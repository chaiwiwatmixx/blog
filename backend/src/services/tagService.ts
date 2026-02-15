import type { Prisma, Tag } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { slugify } from '../utils/slug.js';

export type TagWithCount = Tag & {
  _count: {
    articles: number;
  };
};

const tagInclude = {
  _count: { select: { articles: true } },
} as const satisfies Prisma.TagInclude;

type TagWithInclude = Prisma.TagGetPayload<{ include: typeof tagInclude }>;

const toTag = (record: TagWithInclude): TagWithCount => ({
  ...record,
});

const generateUniqueSlug = async (base: string, excludeId?: string): Promise<string> => {
  const baseSlug = slugify(base);
  let candidate = baseSlug;
  let counter = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.tag.findFirst({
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

export const findAll = async (): Promise<TagWithCount[]> => {
  const tags = await prisma.tag.findMany({ include: tagInclude, orderBy: { createdAt: 'desc' } });
  return tags.map(toTag);
};

export const findById = async (id: string): Promise<TagWithCount | null> => {
  const tag = await prisma.tag.findUnique({ where: { id }, include: tagInclude });
  return tag ? toTag(tag) : null;
};

export const create = async (data: { name: string; slug?: string | undefined }): Promise<TagWithCount> => {
  const uniqueSlug = await generateUniqueSlug(data.slug ?? data.name);

  const created = await prisma.tag.create({
    data: {
      name: data.name,
      slug: uniqueSlug,
    },
    include: tagInclude,
  });

  return toTag(created);
};

export const update = async (
  id: string,
  data: { name?: string | undefined; slug?: string | undefined },
): Promise<TagWithCount | null> => {
  const existing = await prisma.tag.findUnique({ where: { id } });
  if (!existing) return null;

  const slugToUse = data.slug ? await generateUniqueSlug(data.slug, id) : undefined;

  const updated = await prisma.tag.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(slugToUse ? { slug: slugToUse } : {}),
    },
    include: tagInclude,
  });

  return toTag(updated);
};

export const remove = async (
  id: string,
): Promise<{ status: 'deleted'; tag: TagWithCount } | { status: 'notFound' }> => {
  const existing = await prisma.tag.findUnique({ where: { id }, include: tagInclude });
  if (!existing) return { status: 'notFound' };

  const deleted = await prisma.tag.delete({ where: { id }, include: tagInclude });
  return { status: 'deleted', tag: toTag(deleted) };
};
