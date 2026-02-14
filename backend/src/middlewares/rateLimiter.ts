import rateLimit from 'express-rate-limit';
import { sendError } from '../utils/response.js';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(res, 'RATE_LIMITED', 'พยายามเข้าสู่ระบบบ่อยเกินไป โปรดลองใหม่ใน 15 นาที', 429),
});
