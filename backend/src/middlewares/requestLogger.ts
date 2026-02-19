/**
 * Request Logging Middleware - บันทึก log สำหรับทุก HTTP request
 * 
 * ใช้สำหรับติดตามและบันทึกข้อมูลการเข้าถึง API ทั้งหมด
 * 
 * @module backend/src/middlewares/requestLogger
 */

import type { Request, Response, NextFunction } from 'express';
import { logRequest, logAuthEvent } from '../utils/logger.js';

/**
 * Middleware สำหรับบันทึก HTTP requests
 * วัดเวลาการประมวลผลและบันทึกข้อมูลที่จำเป็น
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  // บันทึกเวลาเริ่มต้น
  const startTime = Date.now();

  // ดึงข้อมูลที่จำเป็นจาก request
  const method = req.method;
  const url = req.originalUrl ?? req.url;
  const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
  const userAgent = req.get('user-agent') ?? 'unknown';

  // สร้างฟังก์ชันสำหรับบันทึก log เมื่อ response เสร็จสิ้น
  const logResponse = (): void => {
    // คำนวณเวลาที่ใช้
    const responseTime = Date.now() - startTime;
    const statusCode = res.statusCode;

    // บันทึก log
    logRequest(
      method,
      url,
      statusCode,
      responseTime,
      userAgent,
      ip,
    );

    // ถ้าเป็น auth endpoint ให้บันทึก auth event ด้วย
    if (url.includes('/auth/login') && method === 'POST') {
      const { email } = req.body as { email?: string };
      if (email) {
        const event = statusCode >= 400 ? 'LOGIN_FAILURE' : 'LOGIN_SUCCESS';
        logAuthEvent(event, email, {
          ip,
          userAgent,
          statusCode,
        });
      }
    }
  };

  // ติดตาม event เมื่อ response เสร็จสิ้น
  res.on('finish', logResponse);

  next();
}

/**
 * Middleware สำหรับกรอง routes ที่ไม่ต้องการ log
 * เช่น health check ที่มีการเรียกบ่อย
 */
export function skipHealthCheck(req: Request): boolean {
  const skipPaths = ['/api/v1/health', '/health'];
  return skipPaths.some(path => req.path === path || req.originalUrl?.includes(path));
}

/**
 * Request logger ที่มีการกรอง routes
 */
export function filteredRequestLogger(req: Request, res: Response, next: NextFunction): void {
  if (skipHealthCheck(req)) {
    next();
    return;
  }
  requestLogger(req, res, next);
}
