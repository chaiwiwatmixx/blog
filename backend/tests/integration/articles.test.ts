// Integration test สำหรับ admin articles endpoints
// ทดสอบ CRUD operations ผ่าน HTTP โดย mock prisma และ auth
import request from 'supertest';
import { app } from '../../src/app';

// ตั้งค่า JWT_SECRET สำหรับ test
process.env.JWT_SECRET = 'test-secret-key-that-is-long-enough-32chars';

// Mock rateLimiter เพื่อหลีกเลี่ยง 429 Too Many Requests ใน tests
jest.mock('../../src/middlewares/rateLimiter', () => ({
  authRateLimiter: (_req: unknown, _res: unknown, next: () => void) => next(),
}));

// Mock prisma
jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    admin: {
      findUnique: jest.fn(),
    },
    article: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

// Mock isomorphic-dompurify
jest.mock('isomorphic-dompurify', () => ({
  sanitize: jest.fn((input: string) => input),
}));

// Mock jose สำหรับ auth middleware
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
import { jwtVerify } from 'jose';

// ข้อมูลจำลอง
// ใช้ CUID format ที่ถูกต้องสำหรับ test data เพราะ validator ใช้ z.string().cuid()
const mockAdmin = {
  id: 'clk95j0xb0000w0k8d3gkb001',
  email: 'admin@example.com',
  name: 'Test Admin',
  password: '$2b$12$hashedpassword',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
};

const mockArticle = {
  id: 'clk95j0xb0001w0k8d3gkb002',
  title: 'Test Article',
  slug: 'test-article',
  excerpt: 'Test excerpt',
  content: '<p>Test content</p>',
  imageUrl: null,
  videoUrl: null,
  published: false,
  publishedAt: null,
  views: 0,
  categoryId: 'clk95j0xb0002w0k8d3gkb003',
  authorId: 'clk95j0xb0000w0k8d3gkb001',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  category: { id: 'clk95j0xb0002w0k8d3gkb003', name: 'Tech', slug: 'tech' },
  tags: [],
  author: { id: 'clk95j0xb0000w0k8d3gkb001', name: 'Test Admin', email: 'admin@example.com' },
};

// Helper: ตั้งค่า mock auth ให้ผ่านสำหรับทุก test ที่ต้องการ authentication
const setupAuthMock = () => {
  (jwtVerify as jest.Mock).mockImplementation(() =>
    Promise.resolve({
      payload: { sub: mockAdmin.id, email: mockAdmin.email, name: mockAdmin.name },
    }),
  );
  (prisma.admin.findUnique as jest.Mock).mockImplementation(() => Promise.resolve(mockAdmin));
};

describe('Articles Admin API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuthMock();
  });

  // ===== GET /api/v1/admin/articles =====
  describe('GET /api/v1/admin/articles', () => {
    it('ดึงรายการบทความสำเร็จ - คืนค่า 200', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([1, [mockArticle]]);

      const response = await request(app)
        .get('/api/v1/admin/articles')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it('ต้องการ authentication - 401 ถ้าไม่มี token', async () => {
      const response = await request(app).get('/api/v1/admin/articles');

      expect(response.status).toBe(401);
    });

    it('รองรับ query params: page, limit', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      const response = await request(app)
        .get('/api/v1/admin/articles?page=2&limit=5')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
    });

    it('validation error - page ไม่ใช่ตัวเลข', async () => {
      const response = await request(app)
        .get('/api/v1/admin/articles?page=abc')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      // validate middleware คืนค่า 400 (Bad Request)
      expect(response.status).toBe(400);
    });
  });

  // ===== POST /api/v1/admin/articles =====
  describe('POST /api/v1/admin/articles', () => {
    // ใช้ CUID format สำหรับ categoryId เพราะ createArticleSchema ใช้ z.string().cuid()
    const validArticleInput = {
      title: 'New Test Article',
      excerpt: 'Test excerpt for new article',
      content: '<p>New article content</p>',
      categoryId: 'clk95j0xb0002w0k8d3gkb003',
    };

    it('สร้างบทความสำเร็จ - คืนค่า 201', async () => {
      (prisma.article.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.article.create as jest.Mock).mockResolvedValue(mockArticle);

      const response = await request(app)
        .post('/api/v1/admin/articles')
        .set('Cookie', 'accessToken=mock.jwt.token')
        .send(validArticleInput);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('ต้องการ authentication - 401 ถ้าไม่มี token', async () => {
      const response = await request(app)
        .post('/api/v1/admin/articles')
        .send(validArticleInput);

      expect(response.status).toBe(401);
    });

    it('validation error - ไม่ส่ง title', async () => {
      const response = await request(app)
        .post('/api/v1/admin/articles')
        .set('Cookie', 'accessToken=mock.jwt.token')
        .send({ excerpt: 'test', content: 'test', categoryId: 'cat-id' });

      // validate middleware คืนค่า 400 (Bad Request)
      expect(response.status).toBe(400);
    });

    it('validation error - ไม่ส่ง categoryId', async () => {
      const response = await request(app)
        .post('/api/v1/admin/articles')
        .set('Cookie', 'accessToken=mock.jwt.token')
        .send({ title: 'Test', excerpt: 'test', content: 'test' });

      // validate middleware คืนค่า 400 (Bad Request)
      expect(response.status).toBe(400);
    });
  });

  // ===== GET /api/v1/admin/articles/:id =====
  describe('GET /api/v1/admin/articles/:id', () => {
    it('ดึงบทความตาม ID สำเร็จ - คืนค่า 200', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticle);

      const response = await request(app)
        .get(`/api/v1/admin/articles/${mockArticle.id}`)
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('คืนค่า 404 เมื่อไม่พบบทความ', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

      // ต้องใช้ CUID format ไม่เช่นนั้น params validation จะคืน 400 แทน 404
      const response = await request(app)
        .get('/api/v1/admin/articles/clk95j0xb9999w0k8d3gkb999')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(404);
    });
  });

  // ===== PUT /api/v1/admin/articles/:id =====
  describe('PUT /api/v1/admin/articles/:id', () => {
    it('อัปเดตบทความสำเร็จ - คืนค่า 200', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticle);
      (prisma.article.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.article.update as jest.Mock).mockResolvedValue({
        ...mockArticle,
        title: 'Updated Title',
      });

      const response = await request(app)
        .put(`/api/v1/admin/articles/${mockArticle.id}`)
        .set('Cookie', 'accessToken=mock.jwt.token')
        .send({ title: 'Updated Title' });

      expect(response.status).toBe(200);
    });
  });

  // ===== DELETE /api/v1/admin/articles/:id =====
  describe('DELETE /api/v1/admin/articles/:id', () => {
    it('ลบบทความสำเร็จ - คืนค่า 200', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticle);
      (prisma.article.delete as jest.Mock).mockResolvedValue(mockArticle);

      const response = await request(app)
        .delete(`/api/v1/admin/articles/${mockArticle.id}`)
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
    });

    it('คืนค่า 404 เมื่อไม่พบบทความที่จะลบ', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .delete('/api/v1/admin/articles/clk95j0xb9999w0k8d3gkb999')
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(404);
    });
  });

  // ===== POST /api/v1/admin/articles/:id/publish =====
  describe('POST /api/v1/admin/articles/:id/publish', () => {
    it('publish บทความสำเร็จ - คืนค่า 200', async () => {
      (prisma.article.update as jest.Mock).mockResolvedValue({
        ...mockArticle,
        published: true,
        publishedAt: new Date(),
      });

      const response = await request(app)
        .post(`/api/v1/admin/articles/${mockArticle.id}/publish`)
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
      expect(response.body.data.published).toBe(true);
    });
  });

  // ===== POST /api/v1/admin/articles/:id/unpublish =====
  describe('POST /api/v1/admin/articles/:id/unpublish', () => {
    it('unpublish บทความสำเร็จ - คืนค่า 200', async () => {
      (prisma.article.update as jest.Mock).mockResolvedValue({
        ...mockArticle,
        published: false,
      });

      const response = await request(app)
        .post(`/api/v1/admin/articles/${mockArticle.id}/unpublish`)
        // cookie name ต้องตรงกับ ACCESS_TOKEN_COOKIE = 'accessToken'
        .set('Cookie', 'accessToken=mock.jwt.token');

      expect(response.status).toBe(200);
      expect(response.body.data.published).toBe(false);
    });
  });
});
