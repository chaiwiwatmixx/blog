import { Course, CourseLesson, CourseSection, CourseStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { slugify } from '../utils/slug.js';
import { sanitizeHtml, sanitizePlainText } from '../utils/sanitize.js';
import type {
  CreateCourseInput,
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

// ประเภทข้อมูลสำหรับ Section + Lesson ที่ใช้ในหลายฟังก์ชัน
export type SectionWithLessons = {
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

// helper: ดึง section ที่ผูกกับ course เพื่อตรวจสอบ ownership
const findSectionInCourse = async (courseId: string, sectionId: string): Promise<CourseSection | null> => {
  return prisma.courseSection.findFirst({ where: { id: sectionId, courseId } });
};

// helper: ดึง lesson ที่ผูกกับ section + course เพื่อความปลอดภัย
const findLessonInCourse = async (
  courseId: string,
  sectionId: string,
  lessonId: string,
): Promise<CourseLesson | null> => {
  return prisma.courseLesson.findFirst({
    where: { id: lessonId, sectionId, section: { courseId } },
  });
};

// helper: จัดเรียง order ของ sections ใหม่ตามข้อมูลใน DB
const recalcSectionOrder = async (courseId: string): Promise<void> => {
  const sections = await prisma.courseSection.findMany({
    where: { courseId },
    orderBy: { order: 'asc' },
    select: { id: true },
  });

  await prisma.$transaction(
    sections.map((section, index) =>
      prisma.courseSection.update({ where: { id: section.id }, data: { order: index } }),
    ),
  );
};

// helper: จัดเรียง order ของ lessons ใน section ใหม่
const recalcLessonOrder = async (sectionId: string): Promise<void> => {
  const lessons = await prisma.courseLesson.findMany({
    where: { sectionId },
    orderBy: { order: 'asc' },
    select: { id: true },
  });

  await prisma.$transaction(
    lessons.map((lesson, index) =>
      prisma.courseLesson.update({ where: { id: lesson.id }, data: { order: index } }),
    ),
  );
};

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

// ===== Section APIs =====

export const listSections = async (courseId: string): Promise<SectionWithLessons[] | null> => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      sections: {
        orderBy: { order: 'asc' },
        include: { lessons: { orderBy: { order: 'asc' } } },
      },
    },
  });

  if (!course) return null;
  return course.sections;
};

export const createSection = async (courseId: string, title: string): Promise<SectionWithLessons | null> => {
  const exists = await prisma.course.findUnique({ where: { id: courseId } });
  if (!exists) return null;

  const nextOrder = await prisma.courseSection.count({ where: { courseId } });

  const section = await prisma.courseSection.create({
    data: {
      title: sanitizePlainText(title),
      courseId,
      order: nextOrder,
    },
    include: { lessons: { orderBy: { order: 'asc' } } },
  });

  return section;
};

export const updateSection = async (
  courseId: string,
  sectionId: string,
  title?: string,
): Promise<SectionWithLessons | null> => {
  const section = await findSectionInCourse(courseId, sectionId);
  if (!section) return null;

  const updated = await prisma.courseSection.update({
    where: { id: sectionId },
    data: title !== undefined ? { title: sanitizePlainText(title) } : {},
    include: { lessons: { orderBy: { order: 'asc' } } },
  });

  return updated;
};

export const deleteSection = async (courseId: string, sectionId: string): Promise<{ id: string } | null> => {
  const section = await findSectionInCourse(courseId, sectionId);
  if (!section) return null;

  // ลบ lessons ก่อนเพื่อป้องกัน FK
  await prisma.courseLesson.deleteMany({ where: { sectionId } });
  await prisma.courseSection.delete({ where: { id: sectionId } });

  await recalcSectionOrder(courseId);

  return { id: sectionId };
};

export const reorderSections = async (courseId: string, ids: string[]): Promise<SectionWithLessons[] | null> => {
  const sections = await prisma.courseSection.findMany({ where: { courseId } });
  if (sections.length === 0) return null;

  const setFromDb = new Set(sections.map(s => s.id));
  const setFromRequest = new Set(ids);

  if (setFromDb.size !== setFromRequest.size || ids.some(id => !setFromDb.has(id))) {
    return null;
  }

  await prisma.$transaction(
    ids.map((id, index) => prisma.courseSection.update({ where: { id }, data: { order: index } })),
  );

  const updated = await prisma.courseSection.findMany({
    where: { courseId },
    orderBy: { order: 'asc' },
    include: { lessons: { orderBy: { order: 'asc' } } },
  });

  return updated;
};

// ===== Lesson APIs =====

export const createLesson = async (
  courseId: string,
  sectionId: string,
  data: { title: string; durationMinutes?: number; description?: string | null | undefined },
): Promise<SectionWithLessons | null> => {
  const section = await findSectionInCourse(courseId, sectionId);
  if (!section) return null;

  const nextOrder = await prisma.courseLesson.count({ where: { sectionId } });

  await prisma.courseLesson.create({
    data: {
      title: sanitizePlainText(data.title),
      durationMinutes: data.durationMinutes ?? 0,
      description:
        data.description === undefined ? null : data.description ? sanitizePlainText(data.description) : null,
      order: nextOrder,
      sectionId,
    },
  });

  const sectionWithLessons = await prisma.courseSection.findUnique({
    where: { id: sectionId },
    include: { lessons: { orderBy: { order: 'asc' } } },
  });

  return sectionWithLessons;
};

export const updateLesson = async (
  courseId: string,
  sectionId: string,
  lessonId: string,
  data: { title?: string | undefined; durationMinutes?: number | undefined; description?: string | null | undefined },
): Promise<SectionWithLessons | null> => {
  const lesson = await findLessonInCourse(courseId, sectionId, lessonId);
  if (!lesson) return null;

  await prisma.courseLesson.update({
    where: { id: lessonId },
    data: {
      ...(data.title !== undefined ? { title: sanitizePlainText(data.title) } : {}),
      ...(data.durationMinutes !== undefined ? { durationMinutes: data.durationMinutes } : {}),
      ...(data.description !== undefined
        ? { description: data.description === null ? null : sanitizePlainText(data.description) }
        : {}),
    },
  });

  const sectionWithLessons = await prisma.courseSection.findUnique({
    where: { id: sectionId },
    include: { lessons: { orderBy: { order: 'asc' } } },
  });

  return sectionWithLessons;
};

export const deleteLesson = async (
  courseId: string,
  sectionId: string,
  lessonId: string,
): Promise<{ id: string } | null> => {
  const lesson = await findLessonInCourse(courseId, sectionId, lessonId);
  if (!lesson) return null;

  await prisma.courseLesson.delete({ where: { id: lessonId } });
  await recalcLessonOrder(sectionId);

  return { id: lessonId };
};

export const reorderLessons = async (
  courseId: string,
  sectionId: string,
  ids: string[],
): Promise<SectionWithLessons | null> => {
  const section = await findSectionInCourse(courseId, sectionId);
  if (!section) return null;

  const lessons = await prisma.courseLesson.findMany({ where: { sectionId } });
  if (lessons.length === 0) return null;

  const setFromDb = new Set(lessons.map(l => l.id));
  const setFromRequest = new Set(ids);

  if (setFromDb.size !== setFromRequest.size || ids.some(id => !setFromDb.has(id))) {
    return null;
  }

  await prisma.$transaction(
    ids.map((id, index) => prisma.courseLesson.update({ where: { id }, data: { order: index } })),
  );

  const updated = await prisma.courseSection.findUnique({
    where: { id: sectionId },
    include: { lessons: { orderBy: { order: 'asc' } } },
  });

  return updated;
};
