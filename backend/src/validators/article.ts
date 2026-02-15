import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const isYoutubeUrl = (url: string): boolean =>
  url.includes('youtube.com') || url.includes('youtu.be');

export const createArticleSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().regex(slugRegex, 'ต้องเป็นรูปแบบ kebab-case และใช้ตัวอักษร a-z, ตัวเลข และขีดกลางเท่านั้น').optional(),
  excerpt: z.string().min(1).max(500),
  content: z.string().min(1),
  imageUrl: z.string().url().optional(),
  videoUrl: z
    .string()
    .url()
    .refine(isYoutubeUrl, 'ต้องเป็น YouTube URL เท่านั้น')
    .optional(),
  categoryId: z.string().cuid(),
  tagIds: z.array(z.string().cuid()).optional(),
});

export const updateArticleSchema = createArticleSchema
  .partial()
  .extend({
    imageUrl: z.string().url().nullable().optional(),
    videoUrl: z
      .string()
      .url()
      .nullable()
      .optional()
      .refine(value => value === null || value === undefined || isYoutubeUrl(value), 'ต้องเป็น YouTube URL เท่านั้น'),
    tagIds: z.array(z.string().cuid()).optional(),
  })
  .refine(data => Object.keys(data).length > 0, {
    message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์สำหรับการอัปเดต',
  });

export const listArticlesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(['all', 'draft', 'published']).default('all'),
  categoryId: z.string().cuid().optional(),
  search: z.string().min(1).max(200).optional(),
});

export const articleIdSchema = z.object({
  id: z.string().cuid(),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
export type ListArticlesQuery = z.infer<typeof listArticlesSchema>;
export type ArticleIdParams = z.infer<typeof articleIdSchema>;
