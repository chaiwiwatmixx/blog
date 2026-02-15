import type { NextFunction, Request, Response } from 'express';
import { validateToken, type SafeAdmin } from '../services/authService.js';
import type { AccessTokenPayload } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

type RequestWithCookies = Omit<Request, 'cookies'> & { cookies?: Record<string, string | undefined> };

export interface AuthenticatedRequest extends RequestWithCookies {
  admin?: SafeAdmin;
  tokenPayload?: AccessTokenPayload;
}

export const ACCESS_TOKEN_COOKIE = 'accessToken';

const getTokenFromRequest = (req: RequestWithCookies): string | null => {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  if (cookies && typeof cookies === 'object') {
    const cookieToken = cookies[ACCESS_TOKEN_COOKIE];
    if (typeof cookieToken === 'string' && cookieToken.length > 0) {
      // ใช้ token จาก cookie เป็นลำดับแรก
      return cookieToken;
    }
  }

  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    // fallback: ใช้ Authorization header แบบ Bearer
    return authHeader.slice('Bearer '.length);
  }

  return null;
};

// Middleware ตรวจสอบสิทธิ์ผู้ดูแลระบบและแนบข้อมูล admin ใน request
export const requireAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  // ดึง token จาก cookie หรือ header
  const token = getTokenFromRequest(req);

  if (!token) {
    sendError(res, 'UNAUTHORIZED', 'กรุณาเข้าสู่ระบบ', 401);
    return;
  }

  // ตรวจสอบ token และแนบข้อมูล admin กับ request
  const result = await validateToken(token);

  if (!result) {
    sendError(res, 'UNAUTHORIZED', 'โทเคนไม่ถูกต้องหรือหมดอายุ', 401);
    return;
  }

  req.admin = result.admin;
  req.tokenPayload = result.payload;

  next();
};
