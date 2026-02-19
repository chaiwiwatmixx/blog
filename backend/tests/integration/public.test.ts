// Integration test สำหรับ public API endpoints
// ทดสอบ endpoints ที่ไม่ต้อง authentication
import request from 'supertest';
import { app } from '../../src/app';

// ตั้งค่า JWT_SECRET สำหรับ test
process.env.JWT_SECRET = 'test-secret-key-that-is-long-enough-32chars';

// Mock prisma
jest.mock('../../src/lib/prisma', () => ({
  prisma: {
    article: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    category: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    tag: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

import { prisma } from '../../src/lib/prisma';

// ข้อมูลจำลองสำหรับ test
const mockPublishedArticle = {
  id: 'article-id-001',
  title: 'Published Article',
  slug: 'published-article',
  excerpt: 'This is a published article',
  content: '<p>Content</p>',
  imageUrl: null,
  videoUrl: null,
  published: true,
  publishedAt: new Date('2024-01-15'),
  views: 100,
  categoryId: 'cat-id-001',
  authorId: 'admin-id-001',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-15'),
  category: { id: 'cat-id-001', name: 'Tech', slug: 'tech' },
  tags: [],
  author: { id: 'admin-id-001', name: 'Admin', email: 'admin@example.com' },
};

const mockCategory = {
  id: 'cat-id-001',
  name: 'Tech',
  slug: 'tech',
  description: 'Technology news',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  _count: { articles: 5 },
};

const mockTag = {
  id: 'tag-id-001',
  name: 'JavaScript',
  slug: 'javascript',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  _count: { articles: 3 },
};

describe('Public API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ===== GET /api/v1/public/articles =====
  describe('GET /api/v1/public/articles', () => {
    it('ดึงรายการบทความ published สำเร็จ - คืนค่า 200', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([1, [mockPublishedArticle]]);

      const response = await request(app).get('/api/v1/public/articles');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it('มี Cache-Control header', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      const response = await request(app).get('/api/v1/public/articles');

      expect(response.headers['cache-control']).toBeDefined();
    });

    it('ไม่ต้องการ authentication', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      const response = await request(app).get('/api/v1/public/articles');

      // ต้องไม่ได้รับ 401
      expect(response.status).not.toBe(401);
    });

    it('รองรับ pagination query params', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      const response = await request(app).get('/api/v1/public/articles?page=1&limit=5');

      expect(response.status).toBe(200);
    });
  });

  // ===== GET /api/v1/public/articles/:slug =====
  describe('GET /api/v1/public/articles/:slug', () => {
    it('ดึงบทความตาม slug สำเร็จ - คืนค่า 200', async () => {
      // publicService.getArticleBySlug ใช้ findFirst (ไม่ใช่ findUnique)
      (prisma.article.findFirst as jest.Mock).mockResolvedValue(mockPublishedArticle);

      const response = await request(app).get('/api/v1/public/articles/published-article');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).toBe('published-article');
    });

    it('คืนค่า 404 เมื่อไม่พบบทความ', async () => {
      // publicService.getArticleBySlug ใช้ findFirst - คืน null = 404
      (prisma.article.findFirst as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/v1/public/articles/not-found-slug');

      expect(response.status).toBe(404);
    });
  });

  // ===== POST /api/v1/public/articles/:slug/view =====
  describe('POST /api/v1/public/articles/:slug/view', () => {
    it('เพิ่ม view counter สำเร็จ - คืนค่า 200', async () => {
      // publicService.incrementViews ใช้ findFirst เพื่อค้น article ก่อน update
      (prisma.article.findFirst as jest.Mock).mockResolvedValue(mockPublishedArticle);
      (prisma.article.update as jest.Mock).mockResolvedValue({
        ...mockPublishedArticle,
        views: 101,
      });

      const response = await request(app).post('/api/v1/public/articles/published-article/view');

      expect(response.status).toBe(200);
    });
  });

  // ===== GET /api/v1/public/home/featured =====
  describe('GET /api/v1/public/home/featured', () => {
    it('ดึง featured articles สำเร็จ - คืนค่า 200', async () => {
      (prisma.article.findMany as jest.Mock).mockResolvedValue([mockPublishedArticle]);

      const response = await request(app).get('/api/v1/public/home/featured');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  // ===== GET /api/v1/public/home/latest =====
  describe('GET /api/v1/public/home/latest', () => {
    it('ดึง latest articles สำเร็จ - คืนค่า 200', async () => {
      (prisma.article.findMany as jest.Mock).mockResolvedValue([mockPublishedArticle]);

      const response = await request(app).get('/api/v1/public/home/latest');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  // ===== GET /api/v1/public/home/popular =====
  describe('GET /api/v1/public/home/popular', () => {
    it('ดึง popular articles สำเร็จ - คืนค่า 200', async () => {
      (prisma.article.findMany as jest.Mock).mockResolvedValue([mockPublishedArticle]);

      const response = await request(app).get('/api/v1/public/home/popular');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  // ===== GET /api/v1/public/search =====
  describe('GET /api/v1/public/search', () => {
    it('ค้นหาบทความด้วย query สำเร็จ - คืนค่า 200', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([1, [mockPublishedArticle]]);

      const response = await request(app).get('/api/v1/public/search?q=test');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('validation error - ไม่ส่ง query param q', async () => {
      const response = await request(app).get('/api/v1/public/search');

      // validate middleware คืนค่า 400 (Bad Request)
      expect(response.status).toBe(400);
    });

    it('คืนค่า empty array เมื่อไม่พบผลลัพธ์', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      const response = await request(app).get('/api/v1/public/search?q=notfound');

      expect(response.status).toBe(200);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data).toHaveLength(0);
    });
  });

  // ===== GET /api/v1/public/categories =====
  describe('GET /api/v1/public/categories', () => {
    it('ดึงรายการ categories สำเร็จ - คืนค่า 200', async () => {
      (prisma.category.findMany as jest.Mock).mockResolvedValue([mockCategory]);

      const response = await request(app).get('/api/v1/public/categories');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });

  // ===== GET /api/v1/public/categories/:slug/articles =====
  describe('GET /api/v1/public/categories/:slug/articles', () => {
    it('ดึงบทความตาม category slug สำเร็จ - คืนค่า 200', async () => {
      (prisma.category.findUnique as jest.Mock).mockResolvedValue(mockCategory);
      (prisma.$transaction as jest.Mock).mockResolvedValue([1, [mockPublishedArticle]]);

      const response = await request(app).get('/api/v1/public/categories/tech/articles');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('คืนค่า 404 เมื่อไม่พบ category', async () => {
      (prisma.category.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/v1/public/categories/not-found/articles');

      expect(response.status).toBe(404);
    });
  });

  // ===== GET /api/v1/public/tags =====
  describe('GET /api/v1/public/tags', () => {
    it('ดึงรายการ tags สำเร็จ - คืนค่า 200', async () => {
      (prisma.tag.findMany as jest.Mock).mockResolvedValue([mockTag]);

      const response = await request(app).get('/api/v1/public/tags');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  // ===== GET /api/v1/public/tags/:slug/articles =====
  describe('GET /api/v1/public/tags/:slug/articles', () => {
    it('ดึงบทความตาม tag slug สำเร็จ - คืนค่า 200', async () => {
      (prisma.tag.findUnique as jest.Mock).mockResolvedValue(mockTag);
      (prisma.$transaction as jest.Mock).mockResolvedValue([1, [mockPublishedArticle]]);

      const response = await request(app).get('/api/v1/public/tags/javascript/articles');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('คืนค่า 404 เมื่อไม่พบ tag', async () => {
      (prisma.tag.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app).get('/api/v1/public/tags/not-found/articles');

      expect(response.status).toBe(404);
    });
  });
});
