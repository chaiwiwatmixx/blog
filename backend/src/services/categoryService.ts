import type { Category, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { slugify } from '../utils/slug.js';

export type CategoryWithCount = Category & {
  _count: {
    articles: number;
  };
};

const categoryInclude = {
  _count: { select: { articles: true } },
} as const satisfies Prisma.CategoryInclude;

type CategoryWithInclude = Prisma.CategoryGetPayload<{ include: typeof categoryInclude }>;

const toCategory = (record: CategoryWithInclude): CategoryWithCount => ({
  ...record,
});

const generateUniqueSlug = async (base: string, excludeId?: string): Promise<string> => {
  const baseSlug = slugify(base);
  let candidate = baseSlug;
  let counter = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.category.findFirst({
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

export const findAll = async (): Promise<CategoryWithCount[]> => {
  const categories = await prisma.category.findMany({
    include: categoryInclude,
    orderBy: { createdAt: 'desc' },
  });

  return categories.map(toCategory);
};

export const findById = async (id: string): Promise<CategoryWithCount | null> => {
  const category = await prisma.category.findUnique({ where: { id }, include: categoryInclude });
  return category ? toCategory(category) : null;
};

export const create = async (
  data: { name: string; slug?: string | undefined; description?: string | undefined },
): Promise<CategoryWithCount> => {
  const uniqueSlug = await generateUniqueSlug(data.slug ?? data.name);

  const created = await prisma.category.create({
    data: {
      name: data.name,
      slug: uniqueSlug,
      ...(data.description ? { description: data.description } : {}),
    },
    include: categoryInclude,
  });

  return toCategory(created);
};

export const update = async (
  id: string,
  data: { name?: string | undefined; slug?: string | undefined; description?: string | undefined },
): Promise<CategoryWithCount | null> => {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return null;

  const slugToUse = data.slug ? await generateUniqueSlug(data.slug, id) : undefined;

  const updated = await prisma.category.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(slugToUse ? { slug: slugToUse } : {}),
    },
    include: categoryInclude,
  });

  return toCategory(updated);
};

export const remove = async (
  id: string,
): Promise<
  | { status: 'deleted'; category: CategoryWithCount }
  | { status: 'notFound' }
  | { status: 'hasArticles'; category: CategoryWithCount }
> => {
  const category = await prisma.category.findUnique({ where: { id }, include: categoryInclude });

  if (!category) return { status: 'notFound' };
  if (category._count.articles > 0) return { status: 'hasArticles', category: toCategory(category) };

  const deleted = await prisma.category.delete({ where: { id }, include: categoryInclude });
  return { status: 'deleted', category: toCategory(deleted) };
};
