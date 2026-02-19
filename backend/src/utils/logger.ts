/**
 * Logger Module - ระบบบันทึก Log ด้วย Pino
 * 
 * ใช้สำหรับบันทึกเหตุการณ์ต่างๆ ในแอพพลิเคชัน
 * รองรับ structured logging ในรูปแบบ JSON
 * 
 * @module backend/src/utils/logger
 */

import pino from 'pino';

// กำหนด log level ตาม environment
const LOG_LEVEL = process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

// กำหนดค่า redact สำหรับซ่อนข้อมูล sensitive
const REDACT_PATHS = [
  'password',
  'token',
  'jwt',
  'secret',
  'authorization',
  'cookie',
  '*.password',
  '*.token',
  '*.secret',
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
];

/**
 * สร้าง Pino logger options
 * ใช้ pino-pretty ใน development และ JSON format ใน production
 */
const isProduction = process.env.NODE_ENV === 'production';

const loggerOptions: pino.LoggerOptions = {
  level: LOG_LEVEL,

  // ซ่อนข้อมูล sensitive
  redact: {
    paths: REDACT_PATHS,
    remove: true,
  },

  // เพิ่ม base properties ทุก log entry
  base: {
    env: process.env.NODE_ENV ?? 'development',
    version: process.env.npm_package_version ?? '1.0.0',
  },
};

// เพิ่ม transport เฉพาะใน development (ไม่ใช่ production)
if (!isProduction) {
  loggerOptions.transport = {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
      ignore: 'pid,hostname',
    },
  };
}

const logger = pino(loggerOptions);

/**
 * Logger สำหรับบันทึก HTTP requests
 * 
 * @param req - Express request object
 * @param res - Express response object
 * @param responseTime - เวลาที่ใช้ในการประมวลผล (ms)
 */
export function logRequest(
  method: string,
  url: string,
  statusCode: number,
  responseTime: number,
  userAgent?: string,
  ip?: string,
): void {
  const logData = {
    type: 'request',
    method,
    url,
    statusCode,
    responseTime: `${responseTime}ms`,
    userAgent,
    ip,
  };

  // Log ตามระดับความสำคัญ
  if (statusCode >= 500) {
    logger.error(logData, 'HTTP Request Failed (Server Error)');
  } else if (statusCode >= 400) {
    logger.warn(logData, 'HTTP Request Failed (Client Error)');
  } else {
    logger.info(logData, 'HTTP Request');
  }
}

/**
 * Logger สำหรับบันทึก Admin actions
 * 
 * @param action - ชื่อ action เช่น CREATE_ARTICLE, UPDATE_ARTICLE
 * @param adminId - ID ของ admin
 * @param details - รายละเอียดเพิ่มเติม
 */
export function logAdminAction(
  action: string,
  adminId: string,
  details: Record<string, unknown>,
): void {
  logger.info({
    type: 'admin_action',
    action,
    adminId,
    timestamp: new Date().toISOString(),
    ...details,
  }, `Admin Action: ${action}`);
}

/**
 * Logger สำหรับบันทึก Authentication events
 * 
 * @param event - ชื่อ event เช่น LOGIN_SUCCESS, LOGIN_FAILURE
 * @param email - Email ที่ใช้ login
 * @param details - รายละเอียดเพิ่มเติม
 */
export function logAuthEvent(
  event: string,
  email: string,
  details?: Record<string, unknown>,
): void {
  const logLevel = event.includes('FAILURE') ? 'warn' : 'info';
  
  logger[logLevel]({
    type: 'auth_event',
    event,
    email,
    timestamp: new Date().toISOString(),
    ...details,
  }, `Auth Event: ${event}`);
}

/**
 * Logger สำหรับบันทึก errors
 * 
 * @param error - Error object
 * @param context - บริบทที่เกิด error
 */
export function logError(
  error: Error,
  context?: Record<string, unknown>,
): void {
  logger.error({
    type: 'error',
    name: error.name,
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    ...context,
  }, `Error: ${error.message}`);
}

/**
 * Logger สำหรับบันทึก database operations
 * 
 * @param operation - ชื่อ operation เช่น query, mutation
 * @param model - ชื่อ model
 * @param duration - เวลาที่ใช้ (ms)
 */
export function logDatabaseOperation(
  operation: string,
  model: string,
  duration: number,
): void {
  logger.debug({
    type: 'db_operation',
    operation,
    model,
    duration: `${duration}ms`,
    timestamp: new Date().toISOString(),
  }, `DB Operation: ${operation} on ${model}`);
}

export { logger };
export default logger;
