import type { Article, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { slugify } from '../utils/slug.js';
import { sanitizeHtml, sanitizePlainText } from '../utils/sanitize.js';

export type ArticleWithRelations = Article & {
  category?: { id: string; name: string; slug: string };
  tags?: { tag: { id: string; name: string; slug: string } }[];
  author?: { id: string; name: string; email: string };
};

export interface ListArticlesParams {
  page: number;
  limit: number;
  status: 'all' | 'draft' | 'published';
  categoryId?: string;
  search?: string;
}

export interface ArticleListResult {
  items: ArticleWithRelations[];
  total: number;
}

const articleInclude = {
  category: { select: { id: true, name: true, slug: true } },
  tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
  author: { select: { id: true, name: true, email: true } },
} as const satisfies Prisma.ArticleInclude;

type ArticleWithInclude = Prisma.ArticleGetPayload<{ include: typeof articleInclude }>;

const toArticle = (record: ArticleWithInclude): ArticleWithRelations => ({
  ...record,
  tags: record.tags?.map(tagLink => ({ tag: tagLink.tag })) ?? [],
});

const generateUniqueSlug = async (base: string, excludeId?: string): Promise<string> => {
  const baseSlug = slugify(base);
  let candidate = baseSlug;
  let counter = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.article.findFirst({
      where: excludeId ? { slug: candidate, NOT: { id: excludeId } } : { slug: candidate },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
};

const buildTagLinks = (tagIds?: string[]): { tag: { connect: { id: string } } }[] =>
  tagIds?.map(tagId => ({
    tag: { connect: { id: tagId } },
  })) ?? [];

export const create = async (
  data: {
    title: string;
    slug?: string | undefined;
    excerpt: string;
    content: string;
    imageUrl?: string | undefined;
    videoUrl?: string | undefined;
    categoryId: string;
    tagIds?: string[] | undefined;
  },
  authorId: string,
): Promise<ArticleWithRelations> => {
  const uniqueSlug = await generateUniqueSlug(data.slug ?? data.title);
  // Sanitize content และ plain text fields เพื่อป้องกัน XSS
  const sanitizedTitle = sanitizePlainText(data.title);
  const sanitizedExcerpt = sanitizePlainText(data.excerpt);
  const sanitizedContent = sanitizeHtml(data.content);

  const created = await prisma.article.create({
    data: {
      title: sanitizedTitle,
      slug: uniqueSlug,
      excerpt: sanitizedExcerpt,
      content: sanitizedContent,
      categoryId: data.categoryId,
      authorId,
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
      ...(data.videoUrl !== undefined ? { videoUrl: data.videoUrl } : {}),
      ...(data.tagIds && data.tagIds.length > 0 ? { tags: { create: buildTagLinks(data.tagIds) } } : {}),
    },
    include: articleInclude,
  });

  return toArticle(created);
};

export const findById = async (id: string): Promise<ArticleWithRelations | null> => {
  const article = await prisma.article.findUnique({
    where: { id },
    include: articleInclude,
  });

  return article ? toArticle(article) : null;
};

export const findBySlug = async (slug: string): Promise<ArticleWithRelations | null> => {
  const article = await prisma.article.findUnique({
    where: { slug },
    include: articleInclude,
  });

  return article ? toArticle(article) : null;
};

export const update = async (
  id: string,
  data: {
    title?: string | undefined;
    slug?: string | null | undefined;
    excerpt?: string | undefined;
    content?: string | undefined;
    imageUrl?: string | null | undefined;
    videoUrl?: string | null | undefined;
    categoryId?: string | undefined;
    tagIds?: string[] | undefined;
  },
): Promise<ArticleWithRelations | null> => {
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return null;

  const slugToUse =
    data.slug === null
      ? existing.slug
      : data.slug
        ? await generateUniqueSlug(data.slug, id)
        : undefined;

  const updateData: Prisma.ArticleUpdateInput = {
    ...(data.title !== undefined ? { title: sanitizePlainText(data.title) } : {}),
    ...(data.excerpt !== undefined ? { excerpt: sanitizePlainText(data.excerpt) } : {}),
    ...(data.content !== undefined ? { content: sanitizeHtml(data.content) } : {}),
    ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
    ...(data.videoUrl !== undefined ? { videoUrl: data.videoUrl } : {}),
    ...(data.categoryId ? { category: { connect: { id: data.categoryId } } } : {}),
    ...(slugToUse ? { slug: slugToUse } : {}),
  };

  if (data.tagIds) {
    updateData.tags = {
      deleteMany: {},
      create: buildTagLinks(data.tagIds),
    };
  }

  const updated = await prisma.article.update({
    where: { id },
    data: updateData,
    include: articleInclude,
  });

  return toArticle(updated);
};

export const remove = async (id: string): Promise<boolean> => {
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return false;

  await prisma.article.delete({ where: { id } });
  return true;
};

export const publish = async (id: string): Promise<ArticleWithRelations | null> => {
  const updated = await prisma.article.update({
    where: { id },
    data: {
      published: true,
      publishedAt: new Date(),
    },
    include: articleInclude,
  });

  return updated ? toArticle(updated) : null;
};

export const unpublish = async (id: string): Promise<ArticleWithRelations | null> => {
  const updated = await prisma.article.update({
    where: { id },
    data: {
      published: false,
    },
    include: articleInclude,
  });

  return updated ? toArticle(updated) : null;
};

export const list = async ({ page, limit, status, categoryId, search }: ListArticlesParams): Promise<ArticleListResult> => {
  const where: Prisma.ArticleWhereInput = {};

  if (status === 'draft') {
    where.published = false;
  } else if (status === 'published') {
    where.published = true;
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { excerpt: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [total, records] = await prisma.$transaction([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      include: articleInclude,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    total,
    items: records.map(toArticle),
  };
};
