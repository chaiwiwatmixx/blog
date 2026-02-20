import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { sanitizePlainText } from '../utils/sanitize.js';

// Service สำหรับจัดการข้อมูล Instructor (ฝั่ง Admin)

export type InstructorWithCount = Prisma.InstructorGetPayload<{ include: { _count: { select: { courses: true } } } }>;

// include สำหรับดึงจำนวนคอร์สที่ผู้สอนมีอยู่
const instructorInclude = {
  _count: { select: { courses: true } },
} as const satisfies Prisma.InstructorInclude;

type InstructorWithInclude = Prisma.InstructorGetPayload<{ include: typeof instructorInclude }>;

const toInstructor = (record: InstructorWithInclude): InstructorWithCount => ({
  ...record,
});

export const findAll = async (): Promise<InstructorWithCount[]> => {
  const instructors = await prisma.instructor.findMany({
    include: instructorInclude,
    orderBy: { createdAt: 'desc' },
  });

  return instructors.map(toInstructor);
};

export const findById = async (id: string): Promise<InstructorWithCount | null> => {
  const instructor = await prisma.instructor.findUnique({ where: { id }, include: instructorInclude });
  return instructor ? toInstructor(instructor) : null;
};

export const create = async (data: {
  name: string;
  bio?: string | undefined;
  avatarUrl?: string | undefined;
}): Promise<InstructorWithCount> => {
  const sanitizedName = sanitizePlainText(data.name);
  const created = await prisma.instructor.create({
    data: {
      name: sanitizedName,
      ...(data.bio !== undefined ? { bio: data.bio } : {}),
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
    },
    include: instructorInclude,
  });

  return toInstructor(created);
};

export const update = async (
  id: string,
  data: { name?: string | undefined; bio?: string | undefined; avatarUrl?: string | undefined },
): Promise<InstructorWithCount | null> => {
  const existing = await prisma.instructor.findUnique({ where: { id } });
  if (!existing) return null;

  const updateData: Prisma.InstructorUpdateInput = {
    ...(data.name !== undefined ? { name: sanitizePlainText(data.name) } : {}),
    ...(data.bio !== undefined ? { bio: data.bio } : {}),
    ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
  };

  const updated = await prisma.instructor.update({
    where: { id },
    data: updateData,
    include: instructorInclude,
  });

  return toInstructor(updated);
};

// ลบผู้สอนแบบ soft-check: หากมีคอร์สจะไม่ลบ
export const remove = async (
  id: string,
): Promise<
  { status: 'deleted'; instructor: InstructorWithCount } | { status: 'notFound' } | { status: 'hasCourses'; instructor: InstructorWithCount }
> => {
  const instructor = await prisma.instructor.findUnique({ where: { id }, include: instructorInclude });
  if (!instructor) return { status: 'notFound' };

  if (instructor._count.courses > 0) {
    return { status: 'hasCourses', instructor: toInstructor(instructor) };
  }

  const deleted = await prisma.instructor.delete({ where: { id }, include: instructorInclude });
  return { status: 'deleted', instructor: toInstructor(deleted) };
};
