import type { CookieOptions, RequestHandler, Request, Response } from 'express';
import { ACCESS_TOKEN_COOKIE, type AuthenticatedRequest } from '../middlewares/auth';
import { login, logout } from '../services/authService.js';
import type { LoginInput } from '../validators/auth.js';
import { sendError, sendSuccess } from '../utils/response.js';

const buildCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000, // 24 ชั่วโมง
});

type AsyncRequestHandler<P = unknown, ResBody = unknown, ReqBody = unknown> = (
  req: Request<P, ResBody, ReqBody>,
  res: Response<ResBody>,
  next: (err?: unknown) => void,
) => Promise<void>;

export const loginHandler: AsyncRequestHandler<unknown, unknown, LoginInput> = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    // ตรวจสอบ credential และคืน token + โปรไฟล์ admin
    const result = await login(email, password);

    if (!result) {
      sendError(res, 'INVALID_CREDENTIALS', 'อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);
      return;
    }

    // ตั้ง cookie httpOnly สำหรับ access token
    res.cookie(ACCESS_TOKEN_COOKIE, result.token, buildCookieOptions());
    sendSuccess(res, { admin: result.admin });
  } catch (error) {
    next(error);
  }
};

export const logoutHandler: RequestHandler = (_req, res, next) => {
  try {
    logout();
    // ล้าง cookie token ออกจากเบราว์เซอร์
    res.clearCookie(ACCESS_TOKEN_COOKIE, buildCookieOptions());
    sendSuccess(res, { message: 'ออกจากระบบสำเร็จ' });
  } catch (error) {
    next(error);
  }
};

export const meHandler: RequestHandler = (req, res) => {
  const authReq = req as AuthenticatedRequest;
  if (!authReq.admin) {
    sendError(res, 'UNAUTHORIZED', 'กรุณาเข้าสู่ระบบ', 401);
    return;
  }

  // คืนข้อมูล admin จาก token ที่ validate แล้ว
  sendSuccess(res, authReq.admin);
};
