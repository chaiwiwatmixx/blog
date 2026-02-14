import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email({ message: 'อีเมลไม่ถูกต้อง' }),
  password: z.string().min(8, { message: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร' }),
});

export type LoginInput = z.infer<typeof loginSchema>;
