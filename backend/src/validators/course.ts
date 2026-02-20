import { z } from 'zod';

// สคีม่า validate สำหรับ Course (ฝั่ง Admin)
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const courseIdSchema = z.object({
  id: z.string().cuid('รูปแบบ ID ไม่ถูกต้อง'),
});

export const listCoursesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['ALL', 'DRAFT', 'PUBLISHED', 'ARCHIVED']).default('ALL'),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  instructorId: z.string().cuid().optional(),
  q: z.string().min(1).max(200).optional(),
});

export const createCourseSchema = z.object({
  title: z.string().min(1, 'กรุณาระบุชื่อคอร์ส').max(200),
  slug: z.string().regex(slugRegex, 'ต้องเป็นรูปแบบ kebab-case: a-z, ตัวเลข, ขีดกลาง').optional(),
  shortDescription: z.string().min(1, 'กรุณากรอกคำอธิบายสั้น').max(500),
  fullDescription: z.string().optional(),
  price: z.coerce.number().min(0, 'ราคาไม่ควรน้อยกว่า 0'),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  totalDuration: z.string().max(100).optional(),
  coverImageUrl: z.string().url('รูปหน้าปกต้องเป็น URL ที่ถูกต้อง'),
  instructorId: z.string().cuid('รูปแบบ ID ผู้สอนไม่ถูกต้อง'),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});

export const updateCourseSchema = createCourseSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, { message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์เพื่อแก้ไข' });

export type CourseIdParams = z.infer<typeof courseIdSchema>;
export type ListCoursesQuery = z.infer<typeof listCoursesQuerySchema>;
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
