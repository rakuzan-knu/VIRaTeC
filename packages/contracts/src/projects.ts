import { z } from 'zod';
import { ProjectStatus, FacultyDivision } from './enums.js';

export const COVER_FOCUS_PATTERN = /^(100|[1-9]?\d)% (100|[1-9]?\d)%$/;

export const CoverFocusSchema = z.string().regex(COVER_FOCUS_PATTERN);

export const ProjectTextSchema = z.object({
  title: z.string().max(300),
  description: z.string().max(10_000),
  coverAlt: z.string().max(300).optional(),
});

export const ProjectTranslationsSchema = z.object({
  en: ProjectTextSchema,
  uk: ProjectTextSchema.optional(),
  de: ProjectTextSchema.optional(),
  fr: ProjectTextSchema.optional(),
  ar: ProjectTextSchema.optional(),
});

export type ProjectTranslations = z.infer<typeof ProjectTranslationsSchema>;

export const ProjectSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(3).max(300),
  description: z.string().min(10).max(10_000),
  status: z.nativeEnum(ProjectStatus).default(ProjectStatus.IDEA),
  faculties: z.array(z.nativeEnum(FacultyDivision)).max(10),
  tags: z.array(z.string().max(64)).max(30).default([]),
  repositoryUrl: z
    .string()
    .url()
    .max(2048)
    .regex(/^https?:\/\//i)
    .optional(),
  demoUrl: z
    .string()
    .url()
    .max(2048)
    .regex(/^https?:\/\//i)
    .optional(),
  coverUrl: z
    .string()
    .url()
    .max(2048)
    .regex(/^https?:\/\//i)
    .nullable()
    .optional(),
  coverFocus: CoverFocusSchema.nullable().optional(),
  translations: ProjectTranslationsSchema.nullable(),
  leadId: z.string().uuid().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ProjectDto = z.infer<typeof ProjectSchema>;

export const CreateProjectSchema = ProjectSchema.omit({
  id: true,
  translations: true,
  leadId: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateProjectDto = z.infer<typeof CreateProjectSchema>;
