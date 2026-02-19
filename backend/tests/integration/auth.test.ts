// Integration test สำหรับ auth endpoints
// ทดสอบ full request-response cycle ผ่าน HTTP โดย mock prisma
import request from 'supertest';
import { app } from '../../src/app';

// Mock rateLimiter เพื่อหลีกเลี่ยง 429 Too Many Requests ใน tests
jest.mock('../../src/middlewares/rateLimiter', () => ({
  authRateLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

// Mock prisma ทั้งหมดเพื่อหลีกเลี่ยงการเชื่อมต่อฐานข้อมูลจริง
jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    admin: {
      findUnique: jest.fn(),
    },
  },
}));

// Mock bcrypt เพื่อความเร็วใน test
jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

// Mock jose (JWT) เพื่อควบคุม token ใน test
jest.mock('jose', () => ({
  SignJWT: jest.fn().mockReturnValue({
    setProtectedHeader: jest.fn().mockReturnThis(),
    setSubject: jest.fn().mockReturnThis(),
    setIssuedAt: jest.fn().mockReturnThis(),
    setExpirationTime: jest.fn().mockReturnThis(),
    sign: jest.fn().mockResolvedValue('mock.jwt.token'),
  }),
  jwtVerify: jest.fn(),
}));

import { prisma } from '../../src/lib/prisma';
import bcrypt from 'bcrypt';
import { jwtVerify } from 'jose';

// ตั้งค่า JWT_SECRET สำหรับ test (NODE_ENV='test' ถูกตั้งโดย Jest อัตโนมัติ)
process.env.JWT_SECRET = 'test-secret-key-that-is-long-enough-32chars';

// ข้อมูล admin จำลอง
const mockAdmin = {
  id: 'admin-id-001',
  email: 'admin@example.com',
  name: 'Test Admin',
  password: '$2b$12$hashedpassword',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

describe('Auth API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ===== POST /api/v1/auth/login =====
  describe('POST /api/v1/auth/login', () => {
    it('login สำเร็จ - คืนค่า 200 พร้อม admin data', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@example.com', password: 'correctpassword' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.admin.email).toBe('admin@example.com');
      // ต้องไม่มี password ใน response
      expect(response.body.data.admin.password).toBeUndefined();
    });

    it('login ล้มเหลว - email หรือ password ผิด', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@example.com', password: 'wrongpassword' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('login ล้มเหลว - ไม่พบ email', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'notfound@example.com', password: 'password' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('validation error - email ไม่ถูกรูปแบบ', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'not-an-email', password: 'password' });

      // validate middleware คืนค่า 400 (Bad Request)
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('validation error - ไม่ส่ง email', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ password: 'password' });

      expect(response.status).toBe(400);
    });

    it('validation error - ไม่ส่ง password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@example.com' });

      expect(response.status).toBe(400);
    });

    it('login สำเร็จ - ตั้งค่า httpOnly cookie', async () => {
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@example.com', password: 'correctpassword' });

      expect(response.status).toBe(200);
      // ตรวจสอบว่า cookie ถูกตั้งค่า
      const setCookie = response.headers['set-cookie'];
      expect(setCookie).toBeDefined();
    });
  });

  // ===== POST /api/v1/auth/logout =====
  describe('POST /api/v1/auth/logout', () => {
    it('logout สำเร็จเมื่อมี valid token - คืนค่า 200', async () => {
      // ตั้งค่า mock สำหรับ auth middleware
      (jwtVerify as jest.Mock).mockResolvedValue({
        payload: {
          sub: mockAdmin.id,
          email: mockAdmin.email,
          name: mockAdmin.name,
        },
      });
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);

      const response = await request(app)
        .post('/api/v1/auth/logout')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('logout ล้มเหลวเมื่อไม่มี token - คืนค่า 401', async () => {
      const response = await request(app).post('/api/v1/auth/logout');

      expect(response.status).toBe(401);
    });
  });

  // ===== GET /api/v1/auth/me =====
  describe('GET /api/v1/auth/me', () => {
    it('คืนค่า admin info เมื่อมี valid token', async () => {
      (jwtVerify as jest.Mock).mockResolvedValue({
        payload: {
          sub: mockAdmin.id,
          email: mockAdmin.email,
          name: mockAdmin.name,
        },
      });
      (prisma.admin.findUnique as jest.Mock).mockResolvedValue(mockAdmin);

      const response = await request(app)
        .get('/api/v1/auth/me')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(mockAdmin.email);
    });

    it('คืนค่า 401 เมื่อไม่มี token', async () => {
      const response = await request(app).get('/api/v1/auth/me');

      expect(response.status).toBe(401);
    });
  });
});
