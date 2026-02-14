import type { ErrorRequestHandler, Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { sendError } from '../utils/response.js';

const logError = (err: unknown, req: Request): void => {
  // Minimal logging to keep structure simple for now. Replace with pino logger later.
  // eslint-disable-next-line no-console
  console.error(`[${req.method} ${req.originalUrl}]`, err);
};

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  logError(err, req);

  if (err instanceof ZodError) {
    return sendError(res, 'VALIDATION_ERROR', 'ข้อมูลไม่ถูกต้อง', 400, err.flatten());
  }

  if (err instanceof Error) {
    return sendError(res, 'INTERNAL_ERROR', err.message, 500);
  }

  return sendError(res, 'UNKNOWN_ERROR', 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ', 500);
};
