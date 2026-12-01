import { z } from 'zod';
import { FacultyDivision } from './enums.js';

export const ResearchPaperSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(3).max(300),
  abstract: z.string().min(10).max(10_000),
  authors: z.array(z.string().min(1).max(200)).min(1).max(50),
  primaryFaculty: z.nativeEnum(FacultyDivision),
  keywords: z.array(z.string().min(1).max(64)).max(30).default([]),
  doi: z.string().max(256).optional(),
  fileUrl: z
    .string()
    .url()
    .max(2048)
    .regex(/^https?:\/\//i)
    .optional(),
  authorId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ResearchPaperDto = z.infer<typeof ResearchPaperSchema>;

export const CreateResearchPaperSchema = ResearchPaperSchema.omit({
  id: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateResearchPaperDto = z.infer<typeof CreateResearchPaperSchema>;
