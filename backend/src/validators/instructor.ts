import { z } from 'zod';

// สคีม่า validate สำหรับ Instructor (ฝั่ง Admin)
const avatarUrlSchema = z.string().url('รูปโปรไฟล์ต้องเป็น URL ที่ถูกต้อง').optional();

export const createInstructorSchema = z.object({
  name: z.string().min(1, 'กรุณาระบุชื่อผู้สอน').max(120),
  bio: z.string().optional(),
  avatarUrl: avatarUrlSchema,
});

export const updateInstructorSchema = createInstructorSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, { message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์เพื่อแก้ไข' });

export const instructorIdSchema = z.object({
  id: z.string().cuid('รูปแบบ ID ไม่ถูกต้อง'),
});

export type CreateInstructorInput = z.infer<typeof createInstructorSchema>;
export type UpdateInstructorInput = z.infer<typeof updateInstructorSchema>;
export type InstructorIdParams = z.infer<typeof instructorIdSchema>;
