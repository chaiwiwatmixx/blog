import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .regex(slugRegex, 'ต้องเป็นรูปแบบ kebab-case และใช้ตัวอักษร a-z, ตัวเลข และขีดกลางเท่านั้น')
    .optional(),
  description: z.string().max(500).optional(),
});

export const updateCategorySchema = createCategorySchema
  .partial()
  .refine(data => Object.keys(data).length > 0, {
    message: 'ต้องส่งข้อมูลอย่างน้อย 1 ฟิลด์สำหรับการอัปเดต',
  });

export const categoryIdSchema = z.object({
  id: z.string().cuid(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryIdParams = z.infer<typeof categoryIdSchema>;
