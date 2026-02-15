import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

// Service สำหรับจัดการข้อมูลบทความฝั่ง Public (ไม่ต้องล็อกอิน)

export type PublicArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  imageUrl: string | null;
  publishedAt: Date | null;
  views: number;
  category: { id: string; name: string; slug: string };
};

export type PublicArticleDetail = PublicArticle & {
  content: string;
  videoUrl: string | null;
  tags: { id: string; name: string; slug: string }[];
  author: { name: string | null } | null;
};

type PublicListResult = {
  items: PublicArticle[];
  total: number;
};

type CategoryArticlesResult = {
  category: { id: string; name: string; slug: string; description: string | null };
  items: PublicArticle[];
  total: number;
};

type TagArticlesResult = {
  tag: { id: string; name: string; slug: string };
  items: PublicArticle[];
  total: number;
};

type PublicArticleDetailResult = PublicArticleDetail | null;

// include พื้นฐานที่ใช้ซ้ำ (category)
export const baseInclude = {
  category: { select: { id: true, name: true, slug: true } },
} as const satisfies Prisma.ArticleInclude;

type ArticleWithBase = Prisma.ArticleGetPayload<{ include: typeof baseInclude }>;

const detailInclude = {
  ...baseInclude,
  tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
  author: { select: { name: true } },
} as const satisfies Prisma.ArticleInclude;

type ArticleWithDetail = Prisma.ArticleGetPayload<{ include: typeof detailInclude }>;

export const toPublicArticle = (record: ArticleWithBase): PublicArticle => ({
  id: record.id,
  title: record.title,
  slug: record.slug,
  excerpt: record.excerpt,
  imageUrl: record.imageUrl ?? null,
  publishedAt: record.publishedAt,
  views: record.views,
  category: record.category,
});

const toPublicArticleDetail = (record: ArticleWithDetail): PublicArticleDetail => ({
  ...toPublicArticle(record),
  content: record.content,
  videoUrl: record.videoUrl ?? null,
  tags: record.tags?.map(link => link.tag) ?? [],
  author: record.author ? { name: record.author.name ?? null } : null,
});

// ดึงรายการบทความที่เผยแพร่ พร้อม pagination และ sort
export const getPublishedArticles = async (
  params: { page: number; limit: number; sort: 'latest' | 'popular' },
): Promise<PublicListResult> => {
  const { page, limit, sort } = params;
  const where: Prisma.ArticleWhereInput = { published: true };
  const orderBy: Prisma.ArticleOrderByWithRelationInput[] =
    sort === 'popular'
      ? [{ views: 'desc' }, { publishedAt: 'desc' }]
      : [{ publishedAt: 'desc' }];

  const [total, records] = await prisma.$transaction([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      include: baseInclude,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    total,
    items: records.map(toPublicArticle),
  };
};

// ดึงบทความแบบรายละเอียดด้วย slug (เฉพาะ published)
export const getArticleBySlug = async (slug: string): Promise<PublicArticleDetailResult> => {
  const article = await prisma.article.findFirst({
    where: { slug, published: true },
    include: detailInclude,
  });

  return article ? toPublicArticleDetail(article) : null;
};

// ดึงบทความตาม slug ของหมวดหมู่
export const getArticlesByCategorySlug = async (
  slug: string,
  page: number,
  limit: number,
): Promise<CategoryArticlesResult | null> => {
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return null;

  const where: Prisma.ArticleWhereInput = { published: true, categoryId: category.id };

  const [total, records] = await prisma.$transaction([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      include: baseInclude,
      orderBy: [{ publishedAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    category: { id: category.id, name: category.name, slug: category.slug, description: category.description ?? null },
    items: records.map(toPublicArticle),
    total,
  };
};

// ดึงบทความตาม slug ของแท็ก
export const getArticlesByTagSlug = async (
  slug: string,
  page: number,
  limit: number,
): Promise<TagArticlesResult | null> => {
  const tag = await prisma.tag.findUnique({ where: { slug } });
  if (!tag) return null;

  const where: Prisma.ArticleWhereInput = {
    published: true,
    tags: { some: { tagId: tag.id } },
  };

  const [total, records] = await prisma.$transaction([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      include: baseInclude,
      orderBy: [{ publishedAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    tag: { id: tag.id, name: tag.name, slug: tag.slug },
    items: records.map(toPublicArticle),
    total,
  };
};

// เพิ่มจำนวนวิวให้บทความที่เผยแพร่
export const incrementViews = async (slug: string): Promise<PublicArticleDetailResult> => {
  const existing = await prisma.article.findFirst({ where: { slug, published: true }, include: detailInclude });
  if (!existing) return null;

  const updated = await prisma.article.update({
    where: { id: existing.id },
    data: { views: { increment: 1 } },
    include: detailInclude,
  });

  return toPublicArticleDetail(updated);
};

// หา related articles จาก category และ tag ที่เหมือนกัน
export const getRelatedArticles = async (slug: string, limit: number): Promise<PublicArticle[]> => {
  const current = await prisma.article.findFirst({
    where: { slug, published: true },
    select: {
      id: true,
      categoryId: true,
      tags: { select: { tagId: true } },
    },
  });

  if (!current) return [];

  const tagIds = current.tags.map(tag => tag.tagId);
  const conditions: Prisma.ArticleWhereInput[] = [];

  if (current.categoryId) {
    conditions.push({ categoryId: current.categoryId });
  }

  if (tagIds.length > 0) {
    conditions.push({ tags: { some: { tagId: { in: tagIds } } } });
  }

  const where: Prisma.ArticleWhereInput = {
    published: true,
    slug: { not: slug },
    ...(conditions.length > 0 ? { OR: conditions } : {}),
  };

  const articles = await prisma.article.findMany({
    where,
    include: baseInclude,
    orderBy: [{ publishedAt: 'desc' }],
    take: limit,
  });

  return articles.map(toPublicArticle);
};

// Featured สำหรับหน้า Home (เรียงตามวันที่เผยแพร่ใหม่สุด)
export const getFeaturedArticles = async (limit: number): Promise<PublicArticle[]> => {
  const articles = await prisma.article.findMany({
    where: { published: true },
    include: baseInclude,
    orderBy: [{ publishedAt: 'desc' }],
    take: limit,
  });

  return articles.map(toPublicArticle);
};

// รายการล่าสุด
export const getLatestArticles = async (limit: number): Promise<PublicArticle[]> => {
  const articles = await prisma.article.findMany({
    where: { published: true },
    include: baseInclude,
    orderBy: [{ publishedAt: 'desc' }],
    take: limit,
  });

  return articles.map(toPublicArticle);
};

// รายการยอดนิยม (views สูงสุด)
export const getPopularArticles = async (limit: number): Promise<PublicArticle[]> => {
  const articles = await prisma.article.findMany({
    where: { published: true },
    include: baseInclude,
    orderBy: [{ views: 'desc' }, { publishedAt: 'desc' }],
    take: limit,
  });

  return articles.map(toPublicArticle);
};
