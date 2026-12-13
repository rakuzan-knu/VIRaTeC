import { randomBytes } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  earnsCertificate,
  LEARNING_CERTIFICATE_CODE,
  LEARNING_CERTIFICATE_STARS,
  LEARNING_STOP_TOTAL,
  type AdminCertificateRow,
  type LearningCertificate,
  type MyLearningCertificate,
} from '@viratec/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../security/audit.service';
import type { ClientContext } from '../common/decorators/client-context.decorator';

const CANDIDATES_MAX = 500;

const CERTIFICATE_SELECT = {
  code: true,
  name: true,
  issuedAt: true,
  revokedAt: true,
} satisfies Prisma.LearningCertificateSelect;

type CertificateRow = Prisma.LearningCertificateGetPayload<{ select: typeof CERTIFICATE_SELECT }>;

const toCertificate = ({
  code,
  name,
  issuedAt,
  revokedAt,
}: CertificateRow): LearningCertificate => ({
  code,
  name,
  issuedAt: issuedAt.toISOString(),
  revokedAt: revokedAt?.toISOString() ?? null,
});

const notFound = () => new NotFoundException('Certificate not found');

@Injectable()
export class LearningCertificateService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async mine(userId: string): Promise<MyLearningCertificate> {
    const [progress, latest] = await Promise.all([
      this.progress(userId),
      this.prisma.learningCertificate.findFirst({
        where: { userId },
        select: CERTIFICATE_SELECT,
        orderBy: { issuedAt: 'desc' },
      }),
    ]);
    return { ...progress, certificate: latest ? toCertificate(latest) : null };
  }

  async verify(code: string): Promise<LearningCertificate> {
    if (!LEARNING_CERTIFICATE_CODE.test(code)) throw notFound();
    const found = await this.prisma.learningCertificate.findUnique({
      where: { code },
      select: CERTIFICATE_SELECT,
    });
    if (!found) throw notFound();
    return toCertificate(found);
  }

  async candidates(): Promise<AdminCertificateRow[]> {
    const [finished, issued] = await Promise.all([
      this.prisma.learningStopProgress.groupBy({
        by: ['userId'],
        having: {
          userId: { _count: { gte: LEARNING_STOP_TOTAL } },
          stars: { _sum: { gte: LEARNING_STOP_TOTAL * LEARNING_CERTIFICATE_STARS } },
        },
        orderBy: { userId: 'asc' },
        take: CANDIDATES_MAX,
      }),
      this.prisma.learningCertificate.findMany({
        select: { userId: true },
        distinct: ['userId'],
        take: CANDIDATES_MAX,
      }),
    ]);
    const ids = [...new Set([...finished, ...issued].map((row) => row.userId))];
    const users = await this.prisma.user.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        name: true,
        email: true,
        learningStops: { select: { stars: true } },
        learningCertificates: {
          select: CERTIFICATE_SELECT,
          orderBy: { issuedAt: 'desc' },
          take: 1,
        },
      },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });
    return users.map(({ id, name, email, learningStops, learningCertificates }) => {
      const stars = learningStops.reduce((sum, stop) => sum + stop.stars, 0);
      const [latest] = learningCertificates;
      return {
        userId: id,
        name,
        email,
        stopsDone: learningStops.length,
        stars,
        eligible: earnsCertificate(learningStops.length, stars),
        certificate: latest ? toCertificate(latest) : null,
      };
    });
  }

  async issue(
    actorId: string,
    userId: string,
    client: ClientContext,
  ): Promise<LearningCertificate> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    if (!user) throw new NotFoundException('User not found');
    const { eligible } = await this.progress(userId);
    if (!eligible) {
      throw new BadRequestException({
        message: 'The course is not completed',
        code: 'CERTIFICATE_NOT_EARNED',
      });
    }
    const existing = await this.prisma.learningCertificate.findUnique({
      where: { activeUserId: userId },
      select: CERTIFICATE_SELECT,
    });
    if (existing) return toCertificate(existing);
    const created = await this.prisma.learningCertificate.create({
      data: {
        code: randomBytes(12).toString('hex'),
        userId,
        activeUserId: userId,
        name: user.name,
      },
      select: CERTIFICATE_SELECT,
    });
    await this.audit.record({
      action: 'admin.certificate_issued',
      actorId,
      targetType: 'user',
      targetId: userId,
      client,
    });
    return toCertificate(created);
  }

  async revoke(actorId: string, code: string, client: ClientContext): Promise<LearningCertificate> {
    const found = await this.prisma.learningCertificate.findUnique({
      where: { code },
      select: { userId: true, revokedAt: true },
    });
    if (!found) throw notFound();
    const updated = await this.prisma.learningCertificate.update({
      where: { code },
      data: { activeUserId: null, revokedAt: found.revokedAt ?? new Date() },
      select: CERTIFICATE_SELECT,
    });
    await this.audit.record({
      action: 'admin.certificate_revoked',
      actorId,
      targetType: 'user',
      targetId: found.userId,
      client,
    });
    return toCertificate(updated);
  }

  private async progress(userId: string) {
    const { _count, _sum } = await this.prisma.learningStopProgress.aggregate({
      where: { userId },
      _count: { userId: true },
      _sum: { stars: true },
    });
    const stopsDone = _count.userId;
    const stars = _sum.stars ?? 0;
    return { stopsDone, stars, eligible: earnsCertificate(stopsDone, stars) };
  }
}
