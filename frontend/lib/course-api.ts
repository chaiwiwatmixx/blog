/**
 * Course API Client
 * ฟังก์ชันเรียก API สำหรับระบบจัดการคอร์สเรียน
 * แยกเป็น Admin APIs และ Public APIs
 */

import { api } from './api';
import { API_ENDPOINTS } from './constants';
import type {
  ApiResponse,
  Instructor,
  Course,
  CourseSection,
  CourseLesson,
  CreateInstructorInput,
  UpdateInstructorInput,
  CreateCourseInput,
  UpdateCourseInput,
  CreateSectionInput,
  UpdateSectionInput,
  CreateLessonInput,
  UpdateLessonInput,
  ReorderInput,
  CourseFilters,
  PublicCourseFilters,
  PaginationMeta,
} from '@/types';

// ============================================
// Admin Instructor APIs
// ============================================

/**
 * ดึงรายการผู้สอนทั้งหมด
 */
export async function getInstructors(): Promise<Instructor[]> {
  const response = await api.get<ApiResponse<Instructor[]>>(API_ENDPOINTS.ADMIN.INSTRUCTORS);
  return response.data.data;
}

/**
 * สร้างผู้สอนใหม่
 */
export async function createInstructor(data: CreateInstructorInput): Promise<Instructor> {
  const response = await api.post<ApiResponse<Instructor>>(API_ENDPOINTS.ADMIN.INSTRUCTORS, data);
  return response.data.data;
}

/**
 * แก้ไขข้อมูลผู้สอน
 */
export async function updateInstructor(id: string, data: UpdateInstructorInput): Promise<Instructor> {
  const response = await api.put<ApiResponse<Instructor>>(API_ENDPOINTS.ADMIN.INSTRUCTOR_BY_ID(id), data);
  return response.data.data;
}

/**
 * ลบผู้สอน
 */
export async function deleteInstructor(id: string): Promise<void> {
  await api.delete(API_ENDPOINTS.ADMIN.INSTRUCTOR_BY_ID(id));
}

// ============================================
// Admin Course APIs
// ============================================

/**
 * ดึงรายการคอร์สทั้งหมด (สำหรับ Admin)
 * รองรับการแบ่งหน้าและตัวกรอง
 */
export async function getCourses(
  filters?: CourseFilters,
  page: number = 1,
  limit: number = 10
): Promise<{ courses: Course[]; meta: PaginationMeta }> {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  params.append('limit', limit.toString());

  if (filters?.status) params.append('status', filters.status);
  if (filters?.level) params.append('level', filters.level);
  if (filters?.instructorId) params.append('instructorId', filters.instructorId);
  if (filters?.q) params.append('q', filters.q);

  const response = await api.get<ApiResponse<Course[]>>(
    `${API_ENDPOINTS.ADMIN.COURSES}?${params.toString()}`
  );

  return {
    courses: response.data.data,
    meta: response.data.meta!,
  };
}

/**
 * ดึงข้อมูลคอร์สตาม ID
 */
export async function getCourse(id: string): Promise<Course> {
  const response = await api.get<ApiResponse<Course>>(API_ENDPOINTS.ADMIN.COURSE_BY_ID(id));
  return response.data.data;
}

/**
 * สร้างคอร์สใหม่
 */
export async function createCourse(data: CreateCourseInput): Promise<Course> {
  const response = await api.post<ApiResponse<Course>>(API_ENDPOINTS.ADMIN.COURSES, data);
  return response.data.data;
}

/**
 * แก้ไขข้อมูลคอร์ส
 */
export async function updateCourse(id: string, data: UpdateCourseInput): Promise<Course> {
  const response = await api.put<ApiResponse<Course>>(API_ENDPOINTS.ADMIN.COURSE_BY_ID(id), data);
  return response.data.data;
}

/**
 * ลบคอร์ส (soft delete - เปลี่ยนสถานะเป็น ARCHIVED)
 */
export async function deleteCourse(id: string): Promise<void> {
  await api.delete(API_ENDPOINTS.ADMIN.COURSE_BY_ID(id));
}

/**
 * เผยแพร่คอร์ส (เปลี่ยนสถานะเป็น PUBLISHED)
 */
export async function publishCourse(id: string): Promise<Course> {
  const response = await api.post<ApiResponse<Course>>(API_ENDPOINTS.ADMIN.COURSE_PUBLISH(id));
  return response.data.data;
}

/**
 * ยกเลิกการเผยแพร่คอร์ส (เปลี่ยนสถานะเป็น DRAFT)
 */
export async function unpublishCourse(id: string): Promise<Course> {
  const response = await api.post<ApiResponse<Course>>(API_ENDPOINTS.ADMIN.COURSE_UNPUBLISH(id));
  return response.data.data;
}

// ============================================
// Admin Section APIs
// ============================================

/**
 * ดึงรายการหัวข้อในเนื้อหาคอร์สทั้งหมด
 */
export async function getSections(courseId: string): Promise<CourseSection[]> {
  const response = await api.get<ApiResponse<CourseSection[]>>(
    API_ENDPOINTS.ADMIN.COURSE_SECTIONS(courseId)
  );
  return response.data.data;
}

/**
 * เพิ่มหัวข้อในเนื้อหาคอร์สใหม่
 */
export async function addSection(courseId: string, data: CreateSectionInput): Promise<CourseSection> {
  const response = await api.post<ApiResponse<CourseSection>>(
    API_ENDPOINTS.ADMIN.COURSE_SECTIONS(courseId),
    data
  );
  return response.data.data;
}

/**
 * แก้ไขหัวข้อในเนื้อหาคอร์ส
 */
export async function updateSection(
  courseId: string,
  sectionId: string,
  data: UpdateSectionInput
): Promise<CourseSection> {
  const response = await api.put<ApiResponse<CourseSection>>(
    API_ENDPOINTS.ADMIN.COURSE_SECTION_BY_ID(courseId, sectionId),
    data
  );
  return response.data.data;
}

/**
 * ลบหัวข้อในเนื้อหาคอร์ส
 */
export async function deleteSection(courseId: string, sectionId: string): Promise<void> {
  await api.delete(API_ENDPOINTS.ADMIN.COURSE_SECTION_BY_ID(courseId, sectionId));
}

/**
 * เรียงลำดับหัวข้อในเนื้อหาคอร์สใหม่
 */
export async function reorderSections(courseId: string, data: ReorderInput): Promise<void> {
  await api.post(API_ENDPOINTS.ADMIN.COURSE_SECTIONS_REORDER(courseId), data);
}

// ============================================
// Admin Lesson APIs
// ============================================

/**
 * ดึงรายการบทเรียนทั้งหมดในหัวข้อ
 */
export async function getLessons(courseId: string, sectionId: string): Promise<CourseLesson[]> {
  const response = await api.get<ApiResponse<CourseLesson[]>>(
    API_ENDPOINTS.ADMIN.COURSE_LESSONS(courseId, sectionId)
  );
  return response.data.data;
}

/**
 * เพิ่มบทเรียนใหม่ในหัวข้อ
 */
export async function addLesson(
  courseId: string,
  sectionId: string,
  data: CreateLessonInput
): Promise<CourseLesson> {
  const response = await api.post<ApiResponse<CourseLesson>>(
    API_ENDPOINTS.ADMIN.COURSE_LESSONS(courseId, sectionId),
    data
  );
  return response.data.data;
}

/**
 * แก้ไขบทเรียน
 */
export async function updateLesson(
  courseId: string,
  sectionId: string,
  lessonId: string,
  data: UpdateLessonInput
): Promise<CourseLesson> {
  const response = await api.put<ApiResponse<CourseLesson>>(
    API_ENDPOINTS.ADMIN.COURSE_LESSON_BY_ID(courseId, sectionId, lessonId),
    data
  );
  return response.data.data;
}

/**
 * ลบบทเรียน
 */
export async function deleteLesson(courseId: string, sectionId: string, lessonId: string): Promise<void> {
  await api.delete(API_ENDPOINTS.ADMIN.COURSE_LESSON_BY_ID(courseId, sectionId, lessonId));
}

/**
 * เรียงลำดับบทเรียนใหม่
 */
export async function reorderLessons(courseId: string, sectionId: string, data: ReorderInput): Promise<void> {
  await api.post(API_ENDPOINTS.ADMIN.COURSE_LESSONS_REORDER(courseId, sectionId), data);
}

// ============================================
// Public Course APIs
// ============================================

/**
 * ดึงรายการคอร์สที่เผยแพร่แล้ว (สำหรับหน้าเว็บสาธารณะ)
 */
export async function getPublicCourses(
  filters?: PublicCourseFilters,
  page: number = 1,
  limit: number = 12
): Promise<{ courses: Course[]; meta: PaginationMeta }> {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  params.append('limit', limit.toString());

  if (filters?.q) params.append('q', filters.q);
  if (filters?.level) params.append('level', filters.level);
  if (filters?.free !== undefined) params.append('free', filters.free.toString());

  const response = await api.get<ApiResponse<Course[]>>(
    `${API_ENDPOINTS.PUBLIC.COURSES}?${params.toString()}`
  );

  return {
    courses: response.data.data,
    meta: response.data.meta!,
  };
}

/**
 * ดึงข้อมูลคอร์สตาม slug (สำหรับหน้าเว็บสาธารณะ)
 * รวม sections, lessons, instructor
 */
export async function getPublicCourse(slug: string): Promise<Course> {
  const response = await api.get<ApiResponse<Course>>(
    API_ENDPOINTS.PUBLIC.COURSE_BY_SLUG(slug)
  );
  return response.data.data;
}

/**
 * ดึงรายการคอร์สที่เกี่ยวข้อง
 */
export async function getRelatedCourses(slug: string): Promise<Course[]> {
  const response = await api.get<ApiResponse<Course[]>>(
    API_ENDPOINTS.PUBLIC.COURSE_RELATED(slug)
  );
  return response.data.data;
}
