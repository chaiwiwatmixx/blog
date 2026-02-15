import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createTagSchema = z.object({
  name: z.string().min(1).max(50),
  slug: z
    .string()
    .regex(slugRegex, 'ต้องเป็นรูปแบบ kebab-case และใช้ตัวอักษร a-z, ตัวเลข และขีดกลางเท่านั้น')
    .optional(),
});

export const updateTagSchema = createTagSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, {
    message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์สำหรับการอัปเดต',
  });

export const tagIdSchema = z.object({
  id: z.string().cuid(),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateTagInput = z.infer<typeof updateTagSchema>;
export type TagIdParams = z.infer<typeof tagIdSchema>;
