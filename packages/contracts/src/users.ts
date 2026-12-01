import { z } from 'zod';
import {
  AdminPermission,
  FacultyDivision,
  OpenToOption,
  ProfileVisibility,
  StaffRole,
  StudyLevel,
  UserRole,
} from './enums.js';
import {
  CountryCodeSchema,
  PROFILE_DETAIL_LIMITS,
  ProfileLanguageSchema,
  ProfileLanguagesSchema,
  ProfileLinksSchema,
} from './profile.js';

const AvatarUrlSchema = z.union([
  z
    .string()
    .url()
    .max(2048)
    .regex(/^https?:\/\//i),
  z
    .string()
    .max(2048)
    .regex(/^\/(?![/\\])\S*$/),
]);

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().max(254),
  name: z.string().min(2).max(80),
  role: z.nativeEnum(UserRole),
  faculty: z.nativeEnum(FacultyDivision),
  department: z.string().max(120).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: AvatarUrlSchema.optional(),
  skills: z.array(z.string().max(32)).max(12).default([]),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type UserDto = z.infer<typeof UserSchema>;

export const AccountSchema = UserSchema.extend({
  studyLevel: z.nativeEnum(StudyLevel).nullable(),
  studyYear: z.number().int().nullable(),
  institution: z.string().nullable(),
  country: z.string().nullable(),
  languages: z.array(ProfileLanguageSchema),
  links: z.record(z.string(), z.string()),
  openTo: z.array(z.nativeEnum(OpenToOption)),
  visibility: z.nativeEnum(ProfileVisibility),
  showEmail: z.boolean(),
  hasPassword: z.boolean(),
  hasGoogle: z.boolean(),
  emailVerified: z.boolean(),
  twoFactorEnabled: z.boolean(),
  staffRole: z.nativeEnum(StaffRole),
  permissions: z.array(z.nativeEnum(AdminPermission)),
  staffExpiresAt: z.date().nullable(),
  termsVersion: z.string().nullable(),
  pendingEmail: z.string().nullable(),
});

export type AccountDto = z.infer<typeof AccountSchema>;

export const SELF_ASSIGNABLE_ROLES = [
  UserRole.STUDENT,
  UserRole.RESEARCHER,
  UserRole.PROFESSOR,
  UserRole.PARTNER,
] as const;

export type SelfAssignableRole = (typeof SELF_ASSIGNABLE_ROLES)[number];

export const isSelfAssignableRole = (role: UserRole): role is SelfAssignableRole =>
  (SELF_ASSIGNABLE_ROLES as readonly UserRole[]).includes(role);

export const PROFILE_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  departmentMax: 120,
  bioMax: 500,
  skillMax: 32,
  skillsMax: 12,
  passwordMin: 8,
  passwordMax: 128,
} as const;

export const UpdateProfileRequestSchema = z.object({
  name: z.string().trim().min(PROFILE_LIMITS.nameMin).max(PROFILE_LIMITS.nameMax).optional(),
  role: z.enum(SELF_ASSIGNABLE_ROLES).optional(),
  faculty: z.nativeEnum(FacultyDivision).optional(),
  department: z.string().trim().max(PROFILE_LIMITS.departmentMax).optional(),
  bio: z.string().trim().max(PROFILE_LIMITS.bioMax).optional(),
  skills: z
    .array(z.string().trim().min(1).max(PROFILE_LIMITS.skillMax))
    .max(PROFILE_LIMITS.skillsMax)
    .optional(),
  studyLevel: z.nativeEnum(StudyLevel).nullable().optional(),
  studyYear: z
    .number()
    .int()
    .min(PROFILE_DETAIL_LIMITS.studyYearMin)
    .max(PROFILE_DETAIL_LIMITS.studyYearMax)
    .nullable()
    .optional(),
  institution: z.string().trim().max(PROFILE_DETAIL_LIMITS.institutionMax).optional(),
  country: CountryCodeSchema.nullable().optional(),
  languages: ProfileLanguagesSchema.optional(),
  links: ProfileLinksSchema.optional(),
  openTo: z.array(z.nativeEnum(OpenToOption)).max(Object.values(OpenToOption).length).optional(),
});

export type UpdateProfileRequestDto = z.infer<typeof UpdateProfileRequestSchema>;

export const AVATAR_LIMITS = {
  maxBytes: 512 * 1024,
  size: 256,
  mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  sourceMaxBytes: 10 * 1024 * 1024,
} as const;

export type AvatarMimeType = (typeof AVATAR_LIMITS.mimeTypes)[number];

const MAX_AVATAR_BASE64_LENGTH = Math.ceil((AVATAR_LIMITS.maxBytes * 4) / 3) + 64;

export const UploadAvatarRequestSchema = z.object({
  image: z
    .string()
    .max(MAX_AVATAR_BASE64_LENGTH)
    .regex(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/),
});

export type UploadAvatarRequestDto = z.infer<typeof UploadAvatarRequestSchema>;

export const ChangePasswordRequestSchema = z.object({
  currentPassword: z.string().max(PROFILE_LIMITS.passwordMax).optional(),
  newPassword: z.string().min(PROFILE_LIMITS.passwordMin).max(PROFILE_LIMITS.passwordMax),
});

export type ChangePasswordRequestDto = z.infer<typeof ChangePasswordRequestSchema>;

const ReauthenticationFields = {
  password: z.string().max(PROFILE_LIMITS.passwordMax).optional(),
  code: z.string().trim().min(6).max(20).optional(),
  googleCredential: z.string().min(1).max(8192).optional(),
};

export const DeleteAccountRequestSchema = z.object({
  confirmation: z.string().min(1).max(254),
  ...ReauthenticationFields,
});

export type DeleteAccountRequestDto = z.infer<typeof DeleteAccountRequestSchema>;

export const RequestEmailChangeSchema = z.object({
  newEmail: z.string().email().max(254),
  ...ReauthenticationFields,
});

export type RequestEmailChangeDto = z.infer<typeof RequestEmailChangeSchema>;

export const AcceptTermsRequestSchema = z.object({
  version: z.string().min(1).max(20),
});

export type AcceptTermsRequestDto = z.infer<typeof AcceptTermsRequestSchema>;

export const LoginRequestSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(6).max(PROFILE_LIMITS.passwordMax),
});

export type LoginRequestDto = z.infer<typeof LoginRequestSchema>;

export const EMAIL_TOKEN_LIMITS = {
  resetCodeLength: 6,
  resetCodeTtlMinutes: 10,
  verifyLinkTtlHours: 24,
} as const;

export const VerifyEmailRequestSchema = z.object({
  token: z.string().min(1).max(128),
});

export type VerifyEmailRequestDto = z.infer<typeof VerifyEmailRequestSchema>;

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email().max(254),
});

export type ForgotPasswordRequestDto = z.infer<typeof ForgotPasswordRequestSchema>;

export const ResetPasswordRequestSchema = z.object({
  email: z.string().email().max(254),
  code: z.string().regex(/^\d{6}$/),
  newPassword: z.string().min(PROFILE_LIMITS.passwordMin).max(PROFILE_LIMITS.passwordMax),
});

export type ResetPasswordRequestDto = z.infer<typeof ResetPasswordRequestSchema>;

export const TERMS_VERSION = '1.1';

export const GoogleAuthRequestSchema = z.object({
  credential: z.string().min(1).max(8192),
  acceptTerms: z.literal(true).optional(),
});

export type GoogleAuthRequestDto = z.infer<typeof GoogleAuthRequestSchema>;

export const RegisterRequestSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(PROFILE_LIMITS.passwordMin).max(PROFILE_LIMITS.passwordMax),
  name: z.string().trim().min(PROFILE_LIMITS.nameMin).max(PROFILE_LIMITS.nameMax),
  role: z.enum(SELF_ASSIGNABLE_ROLES).default(UserRole.STUDENT),
  faculty: z.nativeEnum(FacultyDivision).default(FacultyDivision.FIT),
  department: z.string().trim().max(PROFILE_LIMITS.departmentMax).optional(),
  acceptTerms: z.literal(true),
});

export type RegisterRequestDto = z.infer<typeof RegisterRequestSchema>;

export const AuthResponseSchema = z.object({
  user: AccountSchema,
});

export type AuthResponseDto = z.infer<typeof AuthResponseSchema>;

export const MfaRequiredResponseSchema = z.object({
  mfaRequired: z.literal(true),
});

export type MfaRequiredResponseDto = z.infer<typeof MfaRequiredResponseSchema>;

export type SignInResponseDto = AuthResponseDto | MfaRequiredResponseDto;

export const isMfaRequired = (response: SignInResponseDto): response is MfaRequiredResponseDto =>
  'mfaRequired' in response;

export const TWO_FACTOR_CODE_LENGTH = 6;
export const BACKUP_CODE_COUNT = 10;

export const TwoFactorCodeRequestSchema = z.object({
  code: z.string().trim().min(6).max(20),
});

export type TwoFactorCodeRequestDto = z.infer<typeof TwoFactorCodeRequestSchema>;

export const TwoFactorSetupResponseSchema = z.object({
  otpauthUrl: z.string(),
  qrCodeSvg: z.string(),
  manualKey: z.string(),
});

export type TwoFactorSetupResponseDto = z.infer<typeof TwoFactorSetupResponseSchema>;

export const BackupCodesResponseSchema = z.object({
  backupCodes: z.array(z.string()),
});

export type BackupCodesResponseDto = z.infer<typeof BackupCodesResponseSchema>;

export const StepUpResponseSchema = z.object({
  elevatedUntil: z.string(),
});

export type StepUpResponseDto = z.infer<typeof StepUpResponseSchema>;
