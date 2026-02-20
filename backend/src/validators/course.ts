import { z } from 'zod';

// สคีม่า validate สำหรับ Course (ฝั่ง Admin)
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const courseIdSchema = z.object({
  id: z.string().cuid('รูปแบบ ID ไม่ถูกต้อง'),
});

// พารามิเตอร์สำหรับ Section/ Lesson
export const sectionIdSchema = z.object({
  sid: z.string().cuid('รูปแบบ ID ไม่ถูกต้อง'),
});

export const lessonIdSchema = z.object({
  lid: z.string().cuid('รูปแบบ ID ไม่ถูกต้อง'),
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

// สร้าง/แก้ไข Section
export const createSectionSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อ Section').max(200),
});

export const updateSectionSchema = createSectionSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, { message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์เพื่อแก้ไข' });

// สร้าง/แก้ไข Lesson
export const createLessonSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อบทเรียน').max(200),
  durationMinutes: z.coerce.number().int().min(0, 'ระยะเวลาต้องไม่ติดลบ').default(0),
  description: z.string().max(2000).nullable().optional(),
});

export const updateLessonSchema = createLessonSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, { message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์เพื่อแก้ไข' });

export const reorderSectionsSchema = z.object({
  ids: z.array(z.string().cuid()).nonempty('ต้องมี Section อย่างน้อย 1 ตัว'),
});

export const reorderLessonsSchema = z.object({
  ids: z.array(z.string().cuid()).nonempty('ต้องมี Lesson อย่างน้อย 1 ตัว'),
});

export type CourseIdParams = z.infer<typeof courseIdSchema>;
export type SectionIdParams = z.infer<typeof sectionIdSchema>;
export type LessonIdParams = z.infer<typeof lessonIdSchema>;
export type ListCoursesQuery = z.infer<typeof listCoursesQuerySchema>;
export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;
export type ReorderSectionsInput = z.infer<typeof reorderSectionsSchema>;
export type ReorderLessonsInput = z.infer<typeof reorderLessonsSchema>;
