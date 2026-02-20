import type { CourseLevel, Prisma } from '@prisma/client';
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

// ===== Course (Public) =====

export type PublicCourse = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  price: number;
  level: CourseLevel;
  totalDuration: string | null;
  coverImageUrl: string;
  publishedAt: Date | null;
  instructor: { id: string; name: string; avatarUrl: string | null };
  sections: {
    id: string;
    title: string;
    order: number;
    lessons: { id: string; title: string; durationMinutes: number; description: string | null; order: number }[];
  }[];
};

type PublicCourseListResult = {
  items: PublicCourse[];
  total: number;
};

// include สำหรับคอร์ส (ใช้ซ้ำ)
const publicCourseInclude = {
  instructor: { select: { id: true, name: true, avatarUrl: true } },
  sections: {
    orderBy: { order: 'asc' },
    include: { lessons: { orderBy: { order: 'asc' } } },
  },
} as const satisfies Prisma.CourseInclude;

type PublicCourseRecord = Prisma.CourseGetPayload<{ include: typeof publicCourseInclude }>;

const toPublicCourse = (record: PublicCourseRecord): PublicCourse => ({
  id: record.id,
  title: record.title,
  slug: record.slug,
  shortDescription: record.shortDescription,
  price: Number(record.price),
  level: record.level,
  totalDuration: record.totalDuration ?? null,
  coverImageUrl: record.coverImageUrl,
  publishedAt: record.publishedAt,
  instructor: record.instructor,
  sections: record.sections.map(section => ({
    id: section.id,
    title: section.title,
    order: section.order,
    lessons: section.lessons.map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      durationMinutes: lesson.durationMinutes,
      description: lesson.description ?? null,
      order: lesson.order,
    })),
  })),
});

// ดึงคอร์สที่เผยแพร่ (พร้อม filter/pagination)
export const getPublishedCourses = async (params: {
  page: number;
  limit: number;
  q?: string | undefined;
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | undefined;
  free?: boolean | undefined;
}): Promise<PublicCourseListResult> => {
  const { page, limit, q, level, free } = params;

  const where: Prisma.CourseWhereInput = {
    status: 'PUBLISHED',
    ...(level ? { level } : {}),
    ...(typeof free === 'boolean' && free ? { price: 0 } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { shortDescription: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [total, records] = await prisma.$transaction([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      include: publicCourseInclude,
      orderBy: [{ sortOrder: 'asc' }, { publishedAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return { items: records.map(toPublicCourse), total };
};

// ดึงรายละเอียดคอร์สด้วย slug (เฉพาะที่ publish แล้ว)
export const getCourseBySlug = async (slug: string): Promise<PublicCourse | null> => {
  const course = await prisma.course.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: publicCourseInclude,
  });

  return course ? toPublicCourse(course) : null;
};

// หา related course โดยพิจารณาระดับเดียวกัน ถ้าไม่มีใช้ล่าสุด
export const getRelatedCourses = async (slug: string, limit: number): Promise<PublicCourse[]> => {
  const current = await prisma.course.findFirst({
    where: { slug, status: 'PUBLISHED' },
    select: { id: true, level: true },
  });

  if (!current) return [];

  const where: Prisma.CourseWhereInput = {
    status: 'PUBLISHED',
    slug: { not: slug },
    ...(current.level ? { level: current.level } : {}),
  };

  const courses = await prisma.course.findMany({
    where,
    include: publicCourseInclude,
    orderBy: [{ sortOrder: 'asc' }, { publishedAt: 'desc' }],
    take: limit,
  });

  // ถ้าไม่มีคอร์สระดับเดียวกัน ให้ fallback เป็นรายการล่าสุด
  if (courses.length === 0) {
    const latest = await prisma.course.findMany({
      where: { status: 'PUBLISHED', slug: { not: slug } },
      include: publicCourseInclude,
      orderBy: [{ publishedAt: 'desc' }],
      take: limit,
    });
    return latest.map(toPublicCourse);
  }

  return courses.map(toPublicCourse);
};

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
