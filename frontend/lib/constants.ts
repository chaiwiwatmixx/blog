export const SITE_NAME = 'TechNews';
export const SITE_DESCRIPTION = 'เว็บข่าวและบทความเทคโนโลยีที่คุณวางใจ';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const DEFAULT_PAGE_SIZE = 12;
export const SEARCH_PAGE_SIZE = 10;
export const RELATED_ARTICLES_LIMIT = 3;
export const FEATURED_ARTICLES_LIMIT = 3;
export const LATEST_ARTICLES_LIMIT = 6;
export const POPULAR_ARTICLES_LIMIT = 5;

export const ROUTES = {
  HOME: '/',
  NEWS: '/news',
  SEARCH: '/search',
  CATEGORY: '/category',
  TAG: '/tag',
  COURSES: '/courses', // Public course list
  ADMIN: {
    LOGIN: '/admin/login',
    DASHBOARD: '/admin',
    ARTICLES: '/admin/articles',
    ARTICLES_NEW: '/admin/articles/new',
    CATEGORIES: '/admin/categories',
    TAGS: '/admin/tags',
    // Course Module (Phase 19)
    INSTRUCTORS: '/admin/instructors',
    COURSES: '/admin/courses',
    COURSES_NEW: '/admin/courses/new',
  },
} as const;

export const API_ENDPOINTS = {
  PUBLIC: {
    ARTICLES: '/public/articles',
    ARTICLE_BY_SLUG: (slug: string) => `/public/articles/${slug}`,
    ARTICLE_VIEW: (slug: string) => `/public/articles/${slug}/view`,
    ARTICLE_RELATED: (slug: string) => `/public/articles/${slug}/related`,
    SEARCH: '/public/search',
    CATEGORIES: '/public/categories',
    CATEGORY_ARTICLES: (slug: string) => `/public/categories/${slug}/articles`,
    TAGS: '/public/tags',
    TAG_ARTICLES: (slug: string) => `/public/tags/${slug}/articles`,
    FEATURED: '/public/home/featured',
    LATEST: '/public/home/latest',
    POPULAR: '/public/home/popular',
    // Course Module (Phase 19) - Public APIs
    COURSES: '/public/courses',
    COURSE_BY_SLUG: (slug: string) => `/public/courses/${slug}`,
    COURSE_RELATED: (slug: string) => `/public/courses/${slug}/related`,
  },
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
  ADMIN: {
    ARTICLES: '/admin/articles',
    ARTICLE_BY_ID: (id: string) => `/admin/articles/${id}`,
    ARTICLE_PUBLISH: (id: string) => `/admin/articles/${id}/publish`,
    ARTICLE_UNPUBLISH: (id: string) => `/admin/articles/${id}/unpublish`,
    CATEGORIES: '/admin/categories',
    CATEGORY_BY_ID: (id: string) => `/admin/categories/${id}`,
    TAGS: '/admin/tags',
    TAG_BY_ID: (id: string) => `/admin/tags/${id}`,
    // Course Module (Phase 19)
    INSTRUCTORS: '/admin/instructors',
    INSTRUCTOR_BY_ID: (id: string) => `/admin/instructors/${id}`,
    COURSES: '/admin/courses',
    COURSE_BY_ID: (id: string) => `/admin/courses/${id}`,
    COURSE_PUBLISH: (id: string) => `/admin/courses/${id}/publish`,
    COURSE_UNPUBLISH: (id: string) => `/admin/courses/${id}/unpublish`,
    COURSE_SECTIONS: (id: string) => `/admin/courses/${id}/sections`,
    COURSE_SECTION_BY_ID: (courseId: string, sectionId: string) => `/admin/courses/${courseId}/sections/${sectionId}`,
    COURSE_SECTIONS_REORDER: (id: string) => `/admin/courses/${id}/sections/reorder`,
    COURSE_LESSONS: (courseId: string, sectionId: string) => `/admin/courses/${courseId}/sections/${sectionId}/lessons`,
    COURSE_LESSON_BY_ID: (courseId: string, sectionId: string, lessonId: string) => `/admin/courses/${courseId}/sections/${sectionId}/lessons/${lessonId}`,
    COURSE_LESSONS_REORDER: (courseId: string, sectionId: string) => `/admin/courses/${courseId}/sections/${sectionId}/lessons/reorder`,
  },
} as const;
