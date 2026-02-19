import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import router from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { filteredRequestLogger } from './middlewares/requestLogger.js';
import { logger } from './utils/logger.js';

const app = express();

// กำหนด CORS origins จาก environment variable หรือ default เป็น localhost
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim()).filter(Boolean)
  : ['http://localhost:3000'];

// Helmet middleware พร้อม CSP headers สำหรับความปลอดภัย
app.use(
  helmet({
    // Content Security Policy - ป้องกัน XSS และการโหลดทรัพยากรจากแหล่งที่ไม่น่าเชื่อถือ
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        // อนุญาต scripts จาก self เท่านั้น
        scriptSrc: ["'self'"],
        // อนุญาต styles จาก self และ inline styles (สำหรับ rich text editor)
        styleSrc: ["'self'", "'unsafe-inline'"],
        // อนุญาต images จาก self และ external URLs (สำหรับ article images)
        imgSrc: ["'self'", 'data:', 'https:', 'http:'],
        // อนุญาต fonts จาก self
        fontSrc: ["'self'"],
        // อนุญาต connect ไปยัง API และ external services
        connectSrc: ["'self'", ...corsOrigins],
        // อนุญาต frames จาก YouTube เท่านั้น (สำหรับ video embeds)
        frameSrc: ["'self'", 'https://www.youtube.com', 'https://youtube.com'],
        // อนุญาต objects จาก self
        objectSrc: ["'none'"],
        // ป้องกันการ embed ใน iframe จาก sites อื่น
        frameAncestors: ["'none'"],
        // บังคับให้ใช้ HTTPS ใน production
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
      },
    },
    // Cross-Origin-Opener-Policy - ป้องกัน side-channel attacks
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    // Cross-Origin-Resource-Policy - ควบคุมการเข้าถึง resources
    crossOriginResourcePolicy: { policy: 'same-origin' },
    // Origin-Agent-Cluster - แยก process สำหรับ security
    originAgentCluster: true,
    // Referrer-Policy - ควบคุมการส่ง referrer header
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    // Strict-Transport-Security - บังคับ HTTPS (production เท่านั้น)
    hsts: process.env.NODE_ENV === 'production' 
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
    // X-Content-Type-Options - ป้องกัน MIME sniffing
    noSniff: true,
    // X-Frame-Options - ป้องกัน clickjacking
    frameguard: { action: 'deny' },
    // X-XSS-Protection - เปิด XSS filter (depricated แต่ยังใช้กับ browsers เก่า)
    xssFilter: true,
  }),
);

// CORS configuration - อนุญาตเฉพาะ origins ที่กำหนด
app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Request logging middleware - บันทึกทุก HTTP request
app.use(filteredRequestLogger);

app.use('/api/v1', router);

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 8080;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`TechNews API running at http://localhost:${PORT}`);
  });
}

export { app };
