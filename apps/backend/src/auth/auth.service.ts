import {
  BadRequestException,
  Injectable,
  ConflictException,
  ForbiddenException,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';
import { OAuth2Client, type TokenPayload } from 'google-auth-library';
import { Prisma, type User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { GoogleAuthDto } from './dto/google-auth.dto';
import { TERMS_VERSION, isSelfAssignableRole } from '@viratec/contracts';
import { toAccount } from '../security/account';
import { buildAvatarUrl } from '../security/avatar-image';
import { ChangePasswordDto } from './dto/change-password.dto';
import type { ClientContext } from '../common/decorators/client-context.decorator';
import { AuditService } from '../security/audit.service';
import { RATE_LIMITS, RateLimitService } from '../security/rate-limit.service';
import { randomToken, sha256Hex } from '../security/crypto';
import { TwoFactorService } from './two-factor.service';
import { SessionsService } from './sessions.service';
import { EmailVerificationService } from './email-verification.service';
import { claimUnverifiedAccountWrites } from './email-ownership';
import { downloadGoogleAvatar, isGoogleAvatarUrl } from './google-avatar';
import { SecurityMailService } from './security-mail.service';

const MFA_CHALLENGE_TTL_MS = 5 * 60_000;
const MFA_CHALLENGE_MAX_ATTEMPTS = 5;
const DEFAULT_REFRESH_TTL_MS = 7 * 24 * 60 * 60_000;

interface SessionCarry {
  mfaVerifiedAt?: Date | null;
  elevatedUntil?: Date | null;
  publishElevatedUntil?: Date | null;
}

interface SignInUser extends TokenSubject {
  isBlocked: boolean;
  twoFactorEnabled: boolean;
}

type TokenSubject = Pick<
  User,
  'id' | 'email' | 'role' | 'faculty' | 'passwordHash' | 'googleId' | 'emailVerifiedAt'
>;

function assertTermsAccepted(acceptTerms: boolean | undefined) {
  if (acceptTerms !== true) {
    throw new BadRequestException('You must accept the Terms of Service and Privacy Policy');
  }
}

const termsAcceptance = () => ({ termsAcceptedAt: new Date(), termsVersion: TERMS_VERSION });

let dummyPasswordHash: Promise<string> | undefined;

function verifyAgainstDummyHash(password: string) {
  dummyPasswordHash ??= argon2.hash(randomToken());
  return dummyPasswordHash.then((hash) => argon2.verify(hash, password));
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private googleClient = new OAuth2Client();

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private sessions: SessionsService,
    private audit?: AuditService,
    private rateLimit?: RateLimitService,
    private twoFactor?: TwoFactorService,
    private emailVerification?: EmailVerificationService,
    private securityMail?: SecurityMailService,
  ) {}

  async register(dto: RegisterDto, client: ClientContext = {}) {
    if (client.ipAddress) {
      await this.rateLimit?.consume(`register:ip:${client.ipAddress}`, RATE_LIMITS.registerPerIp);
    }
    if (dto.role && !isSelfAssignableRole(dto.role)) {
      throw new ForbiddenException('Privileged roles cannot be selected during registration');
    }
    assertTermsAccepted(dto.acceptTerms);

    const [existing, passwordHash] = await Promise.all([
      this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase() },
        select: { id: true },
      }),
      argon2.hash(dto.password),
    ]);

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const user = await this.prisma.user
      .create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
          name: dto.name,
          role: dto.role,
          faculty: dto.faculty,
          department: dto.department,
          ...termsAcceptance(),
        },
      })
      .catch((error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          throw new ConflictException('User with this email already exists');
        }
        throw error;
      });

    await this.emailVerification?.sendAfterRegistration(user);
    const tokens = await this.generateTokens(user, client);
    return {
      user: toAccount(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto, client: ClientContext = {}) {
    const email = dto.email.toLowerCase();
    const accountKey = `login:account:${sha256Hex(email)}`;
    await Promise.all([
      this.rateLimit?.consume(accountKey, RATE_LIMITS.loginPerAccount),
      client.ipAddress
        ? this.rateLimit?.consume(`login:ip:${client.ipAddress}`, RATE_LIMITS.loginPerIp)
        : undefined,
    ]);

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user?.passwordHash) {
      await verifyAgainstDummyHash(dto.password);
      throw new UnauthorizedException('Invalid email or password');
    }

    const isValid = await argon2.verify(user.passwordHash, dto.password);
    if (!isValid) {
      void this.audit?.record({ action: 'auth.login_failed', actorId: user.id, client });
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.rateLimit?.reset(accountKey);
    return this.completeSignIn(user, client);
  }

  private async completeSignIn<T extends SignInUser>(user: T, client: ClientContext) {
    if (user.isBlocked) {
      void this.audit?.record({ action: 'auth.login_blocked', actorId: user.id, client });
      throw new ForbiddenException('This account has been suspended');
    }

    if (user.twoFactorEnabled) {
      const challengeToken = randomToken();
      await this.prisma.mfaChallenge.create({
        data: {
          userId: user.id,
          tokenHash: sha256Hex(challengeToken),
          expiresAt: new Date(Date.now() + MFA_CHALLENGE_TTL_MS),
          userAgent: client.userAgent ?? null,
          ipAddress: client.ipAddress ?? null,
        },
      });
      return { mfaRequired: true as const, challengeToken };
    }

    const tokens = await this.generateTokens(user, client);
    await this.alertNewDevice(user, client);
    void this.audit?.record({ action: 'auth.login', actorId: user.id, client });
    return {
      user: toAccount(user as unknown as Parameters<typeof toAccount>[0]),
      ...tokens,
    };
  }

  private async alertNewDevice({ id, email }: Pick<User, 'id' | 'email'>, client: ClientContext) {
    if (!this.securityMail || !client.userAgent) return;
    try {
      const where = { actorId: id, action: 'auth.login' };
      const [anyLogin, sameDevice] = await Promise.all([
        this.prisma.auditLog.findFirst({ where, select: { id: true } }),
        this.prisma.auditLog.findFirst({
          where: { ...where, userAgent: client.userAgent },
          select: { id: true },
        }),
      ]);
      if (anyLogin && !sameDevice) await this.securityMail.newDevice(email, client.userAgent);
    } catch (error) {
      this.logger.warn(`New device check failed: ${String(error)}`);
    }
  }

  private async importGoogleAvatar(user: User, url: string | null | undefined): Promise<User> {
    try {
      const image = await downloadGoogleAvatar(url);
      if (!image) return user;
      return await this.prisma.$transaction(async (tx) => {
        const avatar = await tx.userAvatar.upsert({
          where: { userId: user.id },
          create: { userId: user.id, ...image },
          update: image,
          select: { updatedAt: true },
        });
        return tx.user.update({
          where: { id: user.id },
          data: { avatarUrl: buildAvatarUrl(user.id, avatar.updatedAt) },
        });
      });
    } catch (error) {
      this.logger.warn(`Google photo was not imported: ${String(error)}`);
      return user;
    }
  }

  async acceptTerms(userId: string, version: string, client: ClientContext = {}) {
    if (version !== TERMS_VERSION) {
      throw new ConflictException({
        message: 'A newer version of the terms is available',
        code: 'TERMS_VERSION_OUTDATED',
      });
    }
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: termsAcceptance(),
    });
    void this.audit?.record({
      action: 'auth.terms_accepted',
      actorId: userId,
      metadata: { version },
      client,
    });
    return toAccount(user);
  }

  async verifyMfaChallenge(challengeToken: string, code: string, client: ClientContext = {}) {
    const challenge = await this.prisma.mfaChallenge.findUnique({
      where: { tokenHash: sha256Hex(challengeToken) },
      include: { user: true },
    });

    if (
      !challenge ||
      challenge.consumedAt ||
      challenge.expiresAt < new Date() ||
      challenge.attempts >= MFA_CHALLENGE_MAX_ATTEMPTS
    ) {
      throw new UnauthorizedException('The sign-in attempt has expired. Sign in again.');
    }

    const [attemptUpdate] = await Promise.all([
      this.prisma.mfaChallenge.updateMany({
        where: {
          id: challenge.id,
          consumedAt: null,
          attempts: { lt: MFA_CHALLENGE_MAX_ATTEMPTS },
        },
        data: { attempts: { increment: 1 } },
      }),
      this.rateLimit?.consume(`mfa:login:${challenge.userId}`, RATE_LIMITS.mfaPerAccount),
    ]);
    if (attemptUpdate.count === 0) {
      throw new UnauthorizedException('The sign-in attempt has expired. Sign in again.');
    }

    if (!this.twoFactor)
      throw new ServiceUnavailableException('Two-factor verification is unavailable');
    await this.twoFactor.requireSecondFactor(challenge.userId, code, client);

    const { count } = await this.prisma.mfaChallenge.updateMany({
      where: { id: challenge.id, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    if (count === 0) {
      throw new UnauthorizedException('The sign-in attempt has expired. Sign in again.');
    }

    const { user } = challenge;
    if (user.isBlocked) {
      throw new ForbiddenException('This account has been suspended');
    }

    const [, tokens] = await Promise.all([
      this.rateLimit?.reset(`mfa:login:${user.id}`),
      this.generateTokens(user, client, randomUUID(), { mfaVerifiedAt: new Date() }),
    ]);
    await this.alertNewDevice(user, client);
    void this.audit?.record({ action: 'auth.mfa_verified', actorId: user.id, client });
    void this.audit?.record({ action: 'auth.login', actorId: user.id, client });
    return { user: toAccount(user), ...tokens };
  }

  async googleAuth(dto: GoogleAuthDto, client: ClientContext = {}) {
    const payload = await this.verifyGoogleCredential(dto.credential);
    const email = payload.email.toLowerCase();

    let user = await this.prisma.user.findUnique({
      where: { googleId: payload.sub },
    });

    if (!user) {
      user = await this.claimUnverifiedByGoogle(email, payload, client);
    }

    if (!user) {
      assertTermsAccepted(dto.acceptTerms);
      try {
        user = await this.prisma.user.create({
          data: {
            email,
            googleId: payload.sub,
            name: payload.name || email.split('@')[0],
            emailVerifiedAt: new Date(),
            ...termsAcceptance(),
          },
        });
        user = await this.importGoogleAvatar(user, payload.picture);
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
          throw error;
        }
        user = await this.prisma.user.findUnique({ where: { googleId: payload.sub } });
        if (!user) {
          throw new ConflictException(
            'An account with this email already exists. Sign in using its existing method.',
          );
        }
      }
    }

    if (!user.emailVerifiedAt && user.email === email && !user.isBlocked) {
      user = await this.prisma.user
        .update({
          where: {
            id: user.id,
            email,
            passwordHash: user.passwordHash,
            AND: { googleId: payload.sub },
            emailVerifiedAt: null,
            isBlocked: false,
          },
          data: { emailVerifiedAt: new Date(), emailOwnershipClaimable: false },
        })
        .catch((error: unknown) => {
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            throw new UnauthorizedException('The account changed. Sign in again.');
          }
          throw error;
        });
    }

    if (isGoogleAvatarUrl(user.avatarUrl)) {
      user = await this.importGoogleAvatar(user, payload.picture ?? user.avatarUrl);
    }

    return this.completeSignIn(user, client);
  }

  private async claimUnverifiedByGoogle(
    email: string,
    payload: TokenPayload,
    client: ClientContext,
  ) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (
      !existing ||
      existing.emailVerifiedAt ||
      !existing.emailOwnershipClaimable ||
      existing.isBlocked
    )
      return null;

    let claimed: User;
    try {
      [claimed] = await this.prisma.$transaction([
        ...claimUnverifiedAccountWrites(this.prisma, existing.id, {
          googleId: payload.sub,
          passwordHash: null,
        }),
      ]);
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return null;
      }
      throw error;
    }
    void this.audit?.record({
      action: 'auth.unverified_account_claimed',
      actorId: existing.id,
      metadata: { method: 'google' },
      client,
    });
    return claimed;
  }

  async verifyGoogleCredential(credential: string): Promise<TokenPayload & { email: string }> {
    const clientId = this.configService.get<string>('google.clientId');
    if (!clientId) {
      throw new ServiceUnavailableException('Google sign-in is not configured');
    }

    let payload: TokenPayload | undefined;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('Invalid Google credential');
    }

    if (!payload?.sub || !payload.email || !payload.email_verified) {
      throw new UnauthorizedException('Google account email is not verified');
    }

    return { ...payload, email: payload.email };
  }

  private runInTransaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    if (typeof this.prisma.$transaction === 'function') {
      return this.prisma.$transaction(fn);
    }
    return fn(this.prisma);
  }

  async refreshToken(refreshToken: string, client: ClientContext = {}) {
    const tokenRecord = await this.prisma.refreshToken.findUnique({
      where: { token: sha256Hex(refreshToken) },
      include: { user: true },
    });

    if (tokenRecord?.revoked) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: tokenRecord.userId, sessionId: tokenRecord.sessionId, revoked: false },
        data: { revoked: true },
      });
      void this.audit?.record({
        action: 'auth.refresh_reuse',
        actorId: tokenRecord.userId,
        metadata: { sessionId: tokenRecord.sessionId },
        client,
      });
    }

    if (!tokenRecord || tokenRecord.revoked || tokenRecord.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (tokenRecord.user.isBlocked) {
      throw new ForbiddenException('This account has been suspended');
    }

    const user = tokenRecord.user;
    const tokens = await this.runInTransaction(async (tx) => {
      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT "id" FROM "refresh_tokens" WHERE "id" = ${tokenRecord.id} FOR UPDATE`;
      }
      const { count } = await tx.refreshToken.updateMany({
        where: { id: tokenRecord.id, revoked: false },
        data: { revoked: true },
      });
      if (count === 0) {
        await tx.refreshToken.updateMany({
          where: { userId: tokenRecord.userId, sessionId: tokenRecord.sessionId, revoked: false },
          data: { revoked: true },
        });
        return null;
      }

      return this.generateTokens(
        user,
        client,
        tokenRecord.sessionId,
        {
          mfaVerifiedAt: tokenRecord.mfaVerifiedAt,
          elevatedUntil: tokenRecord.elevatedUntil,
          publishElevatedUntil: tokenRecord.publishElevatedUntil,
        },
        tx,
      );
    });

    if (!tokens) {
      void this.audit?.record({
        action: 'auth.refresh_reuse',
        actorId: tokenRecord.userId,
        metadata: { sessionId: tokenRecord.sessionId },
        client,
      });
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return {
      user: toAccount(user),
      ...tokens,
    };
  }

  private async generateTokens(
    user: TokenSubject,
    client: ClientContext = {},
    sessionId: string = randomUUID(),
    carry: SessionCarry = {},
    tx: Prisma.TransactionClient = this.prisma,
  ) {
    const { id: userId, email, role, faculty } = user;
    const payload = { sub: userId, email, role, faculty, sid: sessionId };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: (this.configService.get<string>('jwt.accessTtl') ||
          '15m') as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(
        { ...payload, jti: randomUUID() },
        {
          secret: this.configService.get<string>('jwt.refreshSecret'),
          expiresIn: (this.configService.get<string>('jwt.refreshTtl') ||
            '7d') as JwtSignOptions['expiresIn'],
        },
      ),
    ]);

    const refreshTtlMs =
      this.configService.get<number>('jwt.refreshTtlMs') ?? DEFAULT_REFRESH_TTL_MS;
    const expiresAt = new Date(Date.now() + refreshTtlMs);

    try {
      await tx.user.update({
        where: {
          id: userId,
          passwordHash: user.passwordHash,
          emailVerifiedAt: user.emailVerifiedAt,
          AND: { googleId: user.googleId },
          isBlocked: false,
        },
        data: {
          updatedAt: new Date(),
          refreshTokens: {
            create: {
              token: sha256Hex(refreshToken),
              sessionId,
              mfaVerifiedAt: carry.mfaVerifiedAt ?? null,
              elevatedUntil: carry.elevatedUntil ?? null,
              publishElevatedUntil: carry.publishElevatedUntil ?? null,
              userAgent: client.userAgent ?? null,
              ipAddress: client.ipAddress ?? null,
              expiresAt,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new UnauthorizedException('The account changed. Sign in again.');
      }
      throw error;
    }

    return { accessToken, refreshToken };
  }

  async linkGoogle(userId: string, dto: GoogleAuthDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    if (user.googleId) {
      throw new ConflictException('A Google account is already connected');
    }

    const payload = await this.verifyGoogleCredential(dto.credential).catch((error: unknown) => {
      if (error instanceof UnauthorizedException) {
        throw new BadRequestException('Invalid Google credential');
      }
      throw error;
    });
    const owner = await this.prisma.user.findUnique({ where: { googleId: payload.sub } });
    if (owner) {
      throw new ConflictException('This Google account is connected to another VIRaTeC account');
    }

    try {
      const updated = await this.prisma.user.update({
        where: {
          id: userId,
          AND: { googleId: null },
          passwordHash: user.passwordHash,
          emailVerifiedAt: user.emailVerifiedAt,
        },
        data: {
          googleId: payload.sub,
          ...(!user.emailVerifiedAt && payload.email.toLowerCase() === user.email
            ? { emailVerifiedAt: new Date() }
            : {}),
        },
      });
      return toAccount(
        updated.avatarUrl ? updated : await this.importGoogleAvatar(updated, payload.picture),
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new ConflictException('The account changed. Sign in again before connecting Google.');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('This Google account is connected to another VIRaTeC account');
      }
      throw error;
    }
  }

  async unlinkGoogle(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    if (!user.passwordHash) {
      throw new BadRequestException('Set a password before disconnecting Google');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { googleId: null },
    });
    return toAccount(updated);
  }

  async getAccount(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    return toAccount(user);
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordDto,
    client: ClientContext = {},
    sessionId?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    if (user.passwordHash) {
      const checkKey = `password:check:${userId}`;
      await this.rateLimit?.consume(checkKey, RATE_LIMITS.passwordCheckPerAccount);
      if (!dto.currentPassword) {
        throw new ForbiddenException('Current password is incorrect');
      }
      const isValid = await argon2.verify(user.passwordHash, dto.currentPassword);
      if (!isValid) {
        throw new ForbiddenException('Current password is incorrect');
      }
      await this.rateLimit?.reset(checkKey);
    }

    const passwordHash = await argon2.hash(dto.newPassword);
    const updated = await this.prisma.user
      .update({
        where: {
          id: userId,
          passwordHash: user.passwordHash,
          emailVerifiedAt: user.emailVerifiedAt,
        },
        data: { passwordHash },
      })
      .catch((error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
          throw new ConflictException(
            'The account changed. Sign in again before changing the password.',
          );
        }
        throw error;
      });
    const currentSession = sessionId
      ? await this.prisma.refreshToken.findFirst({
          where: { userId, sessionId, revoked: false },
          select: { mfaVerifiedAt: true },
        })
      : null;
    await this.sessions.revokeAll(userId);
    await this.securityMail?.passwordChanged(updated.email);

    const tokens = await this.generateTokens(updated, client, sessionId, {
      mfaVerifiedAt: currentSession?.mfaVerifiedAt ?? null,
    });
    return {
      user: toAccount(updated),
      ...tokens,
    };
  }
}
