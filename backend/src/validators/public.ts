import { z } from 'zod';

// Schema สำหรับ validate query ของ Public Articles list
export const publicListArticlesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(['latest', 'popular']).default('latest'),
});

export const slugParamsSchema = z.object({
  slug: z.string().min(1),
});

// จำกัดจำนวน related articles
export const relatedQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(10).default(6),
});

// Query สำหรับคอร์สฝั่ง Public
export const publicListCoursesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().min(1).max(200).optional(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  free: z.coerce.boolean().default(false),
});

// จำกัด related courses
export const relatedCourseQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(10).default(4),
});

// ใช้กับ featured section หน้า Home
export const featuredQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(5).default(3),
});

// ใช้กับ latest section หน้า Home
export const latestQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

// ใช้กับ popular section หน้า Home
export const popularQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(10).default(5),
});

// Schema ค้นหาบทความฝั่ง public
export const searchQuerySchema = z.object({
  q: z.string().min(2).max(200),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// Schema สำหรับดึงบทความตามหมวดหมู่/แท็ก
export const categoryArticlesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const tagArticlesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type PublicListArticlesQuery = z.infer<typeof publicListArticlesSchema>;
export type SlugParams = z.infer<typeof slugParamsSchema>;
export type RelatedQuery = z.infer<typeof relatedQuerySchema>;
export type PublicListCoursesQuery = z.infer<typeof publicListCoursesSchema>;
export type RelatedCourseQuery = z.infer<typeof relatedCourseQuerySchema>;
export type FeaturedQuery = z.infer<typeof featuredQuerySchema>;
export type LatestQuery = z.infer<typeof latestQuerySchema>;
export type PopularQuery = z.infer<typeof popularQuerySchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type CategoryArticlesQuery = z.infer<typeof categoryArticlesQuerySchema>;
export type TagArticlesQuery = z.infer<typeof tagArticlesQuerySchema>;
