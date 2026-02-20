import { Course, CourseStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { slugify } from '../utils/slug.js';
import { sanitizeHtml, sanitizePlainText } from '../utils/sanitize.js';
import type {
  CreateCourseInput,
  ListCoursesQuery,
  UpdateCourseInput,
} from '../validators/course.js';

// Service สำหรับจัดการข้อมูล Course (ฝั่ง Admin)

export type CourseWithRelations = Course & {
  instructor: { id: string; name: string; bio: string | null; avatarUrl: string | null };
  sections: {
    id: string;
    title: string;
    order: number;
    lessons: {
      id: string;
      title: string;
      durationMinutes: number;
      description: string | null;
      order: number;
    }[];
  }[];
  learnItems: { id: string; text: string; order: number }[];
  audiences: { id: string; text: string; order: number }[];
};

const courseInclude = {
  instructor: { select: { id: true, name: true, bio: true, avatarUrl: true } },
  sections: {
    orderBy: { order: 'asc' },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
      },
    },
  },
  learnItems: { orderBy: { order: 'asc' } },
  audiences: { orderBy: { order: 'asc' } },
} as const satisfies Prisma.CourseInclude;

type CourseWithInclude = Prisma.CourseGetPayload<{ include: typeof courseInclude }>;

const toCourse = (record: CourseWithInclude): CourseWithRelations => ({
  ...record,
});

const generateUniqueSlug = async (base: string, excludeId?: string): Promise<string> => {
  const baseSlug = slugify(base);
  let candidate = baseSlug;
  let counter = 1;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const existing = await prisma.course.findFirst({
      where: excludeId ? { slug: candidate, NOT: { id: excludeId } } : { slug: candidate },
      select: { id: true },
    });

    if (!existing) return candidate;

    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
};

export interface ListCoursesParams {
  page: number;
  limit: number;
  status: 'ALL' | CourseStatus;
  level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | undefined;
  instructorId?: string | undefined;
  q?: string | undefined;
}

export interface CourseListResult {
  items: CourseWithRelations[];
  total: number;
}

export const list = async (params: ListCoursesParams): Promise<CourseListResult> => {
  const { page, limit, status, level, instructorId, q } = params;
  const where: Prisma.CourseWhereInput = {
    ...(status !== 'ALL' ? { status } : {}),
    ...(level ? { level } : {}),
    ...(instructorId ? { instructorId } : {}),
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
      include: courseInclude,
      orderBy: [
        { sortOrder: 'asc' },
        { createdAt: 'desc' },
      ],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return { items: records.map(toCourse), total };
};

export const findById = async (id: string): Promise<CourseWithRelations | null> => {
  const course = await prisma.course.findUnique({ where: { id }, include: courseInclude });
  return course ? toCourse(course) : null;
};

export const findBySlug = async (slug: string): Promise<CourseWithRelations | null> => {
  const course = await prisma.course.findUnique({ where: { slug }, include: courseInclude });
  return course ? toCourse(course) : null;
};

export const create = async (data: CreateCourseInput): Promise<CourseWithRelations> => {
  const uniqueSlug = await generateUniqueSlug(data.slug ?? data.title);

  const sanitizedTitle = sanitizePlainText(data.title);
  const sanitizedShort = sanitizePlainText(data.shortDescription);
  const sanitizedFull = data.fullDescription ? sanitizeHtml(data.fullDescription) : undefined;
  const sanitizedDuration = data.totalDuration ? sanitizePlainText(data.totalDuration) : undefined;

  const created = await prisma.course.create({
    data: {
      title: sanitizedTitle,
      slug: uniqueSlug,
      shortDescription: sanitizedShort,
      ...(sanitizedFull !== undefined ? { fullDescription: sanitizedFull } : {}),
      price: new Prisma.Decimal(data.price),
      level: data.level,
      ...(sanitizedDuration !== undefined ? { totalDuration: sanitizedDuration } : {}),
      coverImageUrl: data.coverImageUrl,
      instructorId: data.instructorId,
      status: data.status ?? 'DRAFT',
      ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
    },
    include: courseInclude,
  });

  return toCourse(created);
};

export const update = async (id: string, data: UpdateCourseInput): Promise<CourseWithRelations | null> => {
  const existing = await prisma.course.findUnique({ where: { id } });
  if (!existing) return null;

  const slugToUse =
    data.slug === null
      ? existing.slug
      : data.slug
        ? await generateUniqueSlug(data.slug, id)
        : undefined;

  const updateData: Prisma.CourseUpdateInput = {
    ...(data.title !== undefined ? { title: sanitizePlainText(data.title) } : {}),
    ...(data.shortDescription !== undefined ? { shortDescription: sanitizePlainText(data.shortDescription) } : {}),
    ...(data.fullDescription !== undefined
      ? { fullDescription: data.fullDescription === null ? null : sanitizeHtml(data.fullDescription) }
      : {}),
    ...(data.price !== undefined ? { price: new Prisma.Decimal(data.price) } : {}),
    ...(data.level !== undefined ? { level: data.level } : {}),
    ...(data.totalDuration !== undefined
      ? { totalDuration: data.totalDuration === null ? null : sanitizePlainText(data.totalDuration) }
      : {}),
    ...(data.coverImageUrl !== undefined ? { coverImageUrl: data.coverImageUrl } : {}),
    ...(data.instructorId !== undefined ? { instructor: { connect: { id: data.instructorId } } } : {}),
    ...(data.status !== undefined ? { status: data.status } : {}),
    ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
    ...(slugToUse ? { slug: slugToUse } : {}),
  };

  const updated = await prisma.course.update({ where: { id }, data: updateData, include: courseInclude });
  return toCourse(updated);
};

export const remove = async (id: string): Promise<CourseWithRelations | null> => {
  const existing = await prisma.course.findUnique({ where: { id }, include: courseInclude });
  if (!existing) return null;

  const deleted = await prisma.course.update({
    where: { id },
    data: { status: 'ARCHIVED', publishedAt: null },
    include: courseInclude,
  });

  return toCourse(deleted);
};

export const publish = async (id: string): Promise<CourseWithRelations | null> => {
  const updated = await prisma.course.update({
    where: { id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
    include: courseInclude,
  });

  return updated ? toCourse(updated) : null;
};

export const unpublish = async (id: string): Promise<CourseWithRelations | null> => {
  const updated = await prisma.course.update({
    where: { id },
    data: { status: 'DRAFT', publishedAt: null },
    include: courseInclude,
  });

  return updated ? toCourse(updated) : null;
};
