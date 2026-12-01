import { z } from 'zod';
import { PublicationType } from './enums.js';
import { CoverFocusSchema } from './projects.js';

export const PublicationBlockSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('paragraph'), text: z.string().max(10_000) }),
  z.object({ kind: z.literal('heading'), text: z.string().max(500) }),
  z.object({
    kind: z.literal('quote'),
    text: z.string().max(5000),
    author: z.string().max(300),
  }),
  z.object({
    kind: z.literal('list'),
    ordered: z.boolean(),
    items: z.array(z.string().max(2000)).max(200),
  }),
  z.object({
    kind: z.literal('image'),
    url: z
      .string()
      .url()
      .max(2048)
      .regex(/^https?:\/\//i),
    alt: z.string().max(300),
    caption: z.string().max(300),
  }),
]);

export type PublicationBlockDto = z.infer<typeof PublicationBlockSchema>;

export const PublicationDetailTextSchema = z.object({
  heroTitle: z.string().max(300),
  heroAccent: z.string().max(300),
  lead: z.string().max(2000),
  formatLabel: z.string().max(120),
  kindLabel: z.string().max(120),
  publishedOn: z.string().max(120),
  readTime: z.string().max(120),
  blocks: z.array(PublicationBlockSchema).max(200),
  authors: z.string().max(500),
  sourceLabel: z.string().max(300),
});

export const PublicationTextSchema = z.object({
  title: z.string().max(300),
  source: z.string().max(300),
  excerpt: z.string().max(2000),
  coverAlt: z.string().max(300).optional(),
  detail: PublicationDetailTextSchema.optional(),
});

export type PublicationText = z.infer<typeof PublicationTextSchema>;

export const PublicationContentSchema = z.object({
  en: PublicationTextSchema,
  uk: PublicationTextSchema.optional(),
  de: PublicationTextSchema.optional(),
  fr: PublicationTextSchema.optional(),
  ar: PublicationTextSchema.optional(),
});

export type PublicationContent = z.infer<typeof PublicationContentSchema>;

export const PublicationSchema = z.object({
  slug: z.string(),
  type: z.nativeEnum(PublicationType),
  year: z.number().int(),
  isFeatured: z.boolean(),
  readMoreLink: z.boolean(),
  coverKey: z.string().nullable(),
  coverFocus: CoverFocusSchema.nullable().optional(),
  sourceUrl: z.string().nullable(),
  pdfUrl: z.string().nullable(),
  detailSource: z.string().nullable(),
  content: PublicationContentSchema,
});

export type PublicationDto = z.infer<typeof PublicationSchema>;
