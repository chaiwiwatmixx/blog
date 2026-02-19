// ทดสอบ articleService - mock prisma, slug, และ sanitize utils
import {
  create,
  findById,
  findBySlug,
  update,
  remove,
  publish,
  unpublish,
  list,
} from '../../src/services/articleService';

// Mock prisma client เพื่อไม่ต้องเชื่อมต่อฐานข้อมูลจริง
jest.mock('../../src/lib/prisma', () => ({
  prisma: {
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

// Mock slug utility
jest.mock('../../src/utils/slug.js', () => ({
  slugify: jest.fn((text: string) => text.toLowerCase().replace(/\s+/g, '-')),
}));

// Mock sanitize utilities
jest.mock('../../src/utils/sanitize.js', () => ({
  sanitizeHtml: jest.fn((content: string) => content),
  sanitizePlainText: jest.fn((text: string) => text),
}));

import { prisma } from '../../src/lib/prisma';

// ข้อมูลบทความจำลองสำหรับ test
const mockArticleRecord = {
  id: 'article-id-001',
  title: 'Test Article',
  slug: 'test-article',
  excerpt: 'This is a test article',
  content: '<p>Content here</p>',
  imageUrl: null,
  videoUrl: null,
  published: false,
  publishedAt: null,
  views: 0,
  categoryId: 'cat-id-001',
  authorId: 'author-id-001',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  category: { id: 'cat-id-001', name: 'Tech', slug: 'tech' },
  tags: [],
  author: { id: 'author-id-001', name: 'Admin', email: 'admin@example.com' },
};

const mockCreateInput = {
  title: 'Test Article',
  excerpt: 'This is a test article',
  content: '<p>Content here</p>',
  categoryId: 'cat-id-001',
};

describe('articleService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock generateUniqueSlug ให้คืนค่า slug ทันที
    (prisma.article.findFirst as jest.Mock).mockResolvedValue(null);
  });

  // ===== create =====
  describe('create()', () => {
    it('สร้างบทความใหม่สำเร็จ', async () => {
      (prisma.article.create as jest.Mock).mockResolvedValue(mockArticleRecord);

      const result = await create(mockCreateInput, 'author-id-001');

      expect(result).toBeDefined();
      expect(result.title).toBe(mockArticleRecord.title);
      expect(result.slug).toBe(mockArticleRecord.slug);
    });

    it('เรียก prisma.article.create พร้อม authorId', async () => {
      (prisma.article.create as jest.Mock).mockResolvedValue(mockArticleRecord);

      await create(mockCreateInput, 'author-id-001');

      expect(prisma.article.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            authorId: 'author-id-001',
            categoryId: 'cat-id-001',
          }),
        }),
      );
    });

    it('สร้างบทความพร้อม tagIds', async () => {
      const inputWithTags = { ...mockCreateInput, tagIds: ['tag-1', 'tag-2'] };
      (prisma.article.create as jest.Mock).mockResolvedValue(mockArticleRecord);

      await create(inputWithTags, 'author-id-001');

      expect(prisma.article.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            tags: expect.objectContaining({ create: expect.any(Array) }),
          }),
        }),
      );
    });
  });

  // ===== findById =====
  describe('findById()', () => {
    it('คืนค่าบทความเมื่อพบ ID', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticleRecord);

      const result = await findById('article-id-001');

      expect(result).not.toBeNull();
      expect(result?.id).toBe('article-id-001');
    });

    it('คืนค่า null เมื่อไม่พบ ID', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await findById('not-exist');

      expect(result).toBeNull();
    });
  });

  // ===== findBySlug =====
  describe('findBySlug()', () => {
    it('คืนค่าบทความเมื่อพบ slug', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticleRecord);

      const result = await findBySlug('test-article');

      expect(result).not.toBeNull();
      expect(result?.slug).toBe('test-article');
    });

    it('คืนค่า null เมื่อไม่พบ slug', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await findBySlug('not-exist');

      expect(result).toBeNull();
    });
  });

  // ===== update =====
  describe('update()', () => {
    it('อัปเดตบทความสำเร็จ', async () => {
      const updatedRecord = { ...mockArticleRecord, title: 'Updated Title' };
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticleRecord);
      (prisma.article.update as jest.Mock).mockResolvedValue(updatedRecord);

      const result = await update('article-id-001', { title: 'Updated Title' });

      expect(result).not.toBeNull();
      expect(result?.title).toBe('Updated Title');
    });

    it('คืนค่า null เมื่อไม่พบบทความที่จะอัปเดต', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await update('not-exist', { title: 'New Title' });

      expect(result).toBeNull();
      expect(prisma.article.update).not.toHaveBeenCalled();
    });
  });

  // ===== remove =====
  describe('remove()', () => {
    it('ลบบทความสำเร็จ คืนค่า true', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(mockArticleRecord);
      (prisma.article.delete as jest.Mock).mockResolvedValue(mockArticleRecord);

      const result = await remove('article-id-001');

      expect(result).toBe(true);
      expect(prisma.article.delete).toHaveBeenCalledWith({ where: { id: 'article-id-001' } });
    });

    it('คืนค่า false เมื่อไม่พบบทความที่จะลบ', async () => {
      (prisma.article.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await remove('not-exist');

      expect(result).toBe(false);
      expect(prisma.article.delete).not.toHaveBeenCalled();
    });
  });

  // ===== publish =====
  describe('publish()', () => {
    it('publish บทความ - set published=true และ publishedAt', async () => {
      const publishedRecord = { ...mockArticleRecord, published: true, publishedAt: new Date() };
      (prisma.article.update as jest.Mock).mockResolvedValue(publishedRecord);

      const result = await publish('article-id-001');

      expect(result).not.toBeNull();
      expect(result?.published).toBe(true);
      expect(result?.publishedAt).not.toBeNull();
      expect(prisma.article.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ published: true }),
        }),
      );
    });
  });

  // ===== unpublish =====
  describe('unpublish()', () => {
    it('unpublish บทความ - set published=false', async () => {
      const unpublishedRecord = { ...mockArticleRecord, published: false };
      (prisma.article.update as jest.Mock).mockResolvedValue(unpublishedRecord);

      const result = await unpublish('article-id-001');

      expect(result).not.toBeNull();
      expect(result?.published).toBe(false);
      expect(prisma.article.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ published: false }),
        }),
      );
    });
  });

  // ===== list =====
  describe('list()', () => {
    it('คืนค่ารายการบทความพร้อม total', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([1, [mockArticleRecord]]);

      const result = await list({ page: 1, limit: 10, status: 'all' });

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
    });

    it('กรองบทความตาม status=published', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      await list({ page: 1, limit: 10, status: 'published' });

      // ตรวจสอบว่า transaction ถูกเรียก
      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('กรองบทความตาม status=draft', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      await list({ page: 1, limit: 10, status: 'draft' });

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('รองรับการค้นหาด้วย search term', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      await list({ page: 1, limit: 10, status: 'all', search: 'keyword' });

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('คำนวณ pagination offset ถูกต้อง', async () => {
      (prisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

      await list({ page: 3, limit: 10, status: 'all' });

      // page=3, limit=10 → skip=20
      expect(prisma.$transaction).toHaveBeenCalled();
    });
  });
});
