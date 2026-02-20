export interface Admin {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    articles: number;
  };
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    articles: number;
  };
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  videoUrl: string | null;
  published: boolean;
  publishedAt: string | null;
  views: number;
  categoryId: string;
  category?: Category;
  authorId: string;
  author?: Admin;
  tags?: Tag[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateArticleInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  categoryId: string;
  tagIds?: string[];
}

export interface UpdateArticleInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  categoryId?: string;
  tagIds?: string[];
}

export interface CreateCategoryInput {
  name: string;
  slug?: string;
  description?: string;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  description?: string;
}

export interface CreateTagInput {
  name: string;
}

export interface UpdateTagInput {
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export type ApiResult<T> = ApiResponse<T> | ApiError;

// ============================================
// Course Module Types (Phase 19)
// ประเภทข้อมูลสำหรับระบบจัดการคอร์สเรียน
// ============================================

/**
 * ระดับความยากของคอร์ส
 */
export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

/**
 * สถานะของคอร์ส
 */
export type CourseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

/**
 * ข้อมูลผู้สอน (Instructor)
 */
export interface Instructor {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    courses: number;
  };
}

/**
 * ข้อมูลบทเรียน (CourseLesson)
 */
export interface CourseLesson {
  id: string;
  sectionId: string;
  title: string;
  durationMinutes: number;
  description: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * ข้อมูลหัวข้อในเนื้อหาคอร์ส (CourseSection)
 */
export interface CourseSection {
  id: string;
  courseId: string;
  title: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  lessons?: CourseLesson[];
  _count?: {
    lessons: number;
  };
}

/**
 * ข้อมูลรายการที่จะเรียนรู้ (CourseLearnItem)
 */
export interface CourseLearnItem {
  id: string;
  courseId: string;
  text: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * ข้อมูลกลุ่มเป้าหมาย (CourseAudience)
 */
export interface CourseAudience {
  id: string;
  courseId: string;
  text: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * ข้อมูลคอร์สเรียน (Course)
 */
export interface Course {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string | null;
  price: string; // Decimal จาก Prisma ส่งมาเป็น string
  level: CourseLevel;
  totalDuration: string | null;
  coverImageUrl: string;
  instructorId: string;
  instructor?: Instructor;
  status: CourseStatus;
  publishedAt: string | null;
  sortOrder: number;
  sections?: CourseSection[];
  learnItems?: CourseLearnItem[];
  audiences?: CourseAudience[];
  createdAt: string;
  updatedAt: string;
  _count?: {
    sections: number;
    learnItems: number;
    audiences: number;
  };
}

// ============================================
// Course Input Types
// ============================================

/**
 * ข้อมูลสำหรับสร้างผู้สอนใหม่
 */
export interface CreateInstructorInput {
  name: string;
  bio?: string;
  avatarUrl?: string;
}

/**
 * ข้อมูลสำหรับแก้ไขผู้สอน
 */
export interface UpdateInstructorInput {
  name?: string;
  bio?: string | null;
  avatarUrl?: string | null;
}

/**
 * ข้อมูลสำหรับสร้างคอร์สใหม่
 */
export interface CreateCourseInput {
  title: string;
  slug?: string;
  shortDescription: string;
  fullDescription?: string;
  price?: number;
  level: CourseLevel;
  totalDuration?: string;
  coverImageUrl: string;
  instructorId: string;
}

/**
 * ข้อมูลสำหรับแก้ไขคอร์ส
 */
export interface UpdateCourseInput {
  title?: string;
  slug?: string;
  shortDescription?: string;
  fullDescription?: string | null;
  price?: number;
  level?: CourseLevel;
  totalDuration?: string | null;
  coverImageUrl?: string;
  instructorId?: string;
  sortOrder?: number;
}

/**
 * ข้อมูลสำหรับสร้างหัวข้อในเนื้อหาคอร์ส
 */
export interface CreateSectionInput {
  title: string;
  order?: number;
}

/**
 * ข้อมูลสำหรับแก้ไขหัวข้อในเนื้อหาคอร์ส
 */
export interface UpdateSectionInput {
  title?: string;
  order?: number;
}

/**
 * ข้อมูลสำหรับสร้างบทเรียน
 */
export interface CreateLessonInput {
  title: string;
  durationMinutes?: number;
  description?: string;
  order?: number;
}

/**
 * ข้อมูลสำหรับแก้ไขบทเรียน
 */
export interface UpdateLessonInput {
  title?: string;
  durationMinutes?: number;
  description?: string | null;
  order?: number;
}

/**
 * ข้อมูลสำหรับเรียงลำดับใหม่ (reorder)
 */
export interface ReorderInput {
  ids: string[];
}

/**
 * ตัวกรองสำหรับการค้นหาคอร์ส (Admin)
 */
export interface CourseFilters {
  status?: CourseStatus;
  level?: CourseLevel;
  instructorId?: string;
  q?: string;
}

/**
 * ตัวกรองสำหรับการค้นหาคอร์ส (Public)
 */
export interface PublicCourseFilters {
  q?: string;
  level?: CourseLevel;
  free?: boolean; // true = ราคา 0
}
