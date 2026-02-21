import React, { Suspense } from 'react';
import { Metadata } from 'next';
import CourseCard from '@/components/course/CourseCard';
import CourseFilters from '@/components/course/CourseFilters';
import { Course, ApiResponse, PaginationMeta, CourseLevel } from '@/types';

// Props ของ page
interface CoursesPageProps {
  searchParams: Promise<{
    page?: string;
    q?: string;
    level?: CourseLevel;
    free?: string;
  }>;
}

// Generate metadata สำหรับ SEO (แบบ dynamic ตาม search params)
export async function generateMetadata({
  searchParams,
}: CoursesPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = params.q;
  const level = params.level;
  const free = params.free === 'true';

  // สร้าง title ตาม filter
  let title = 'คอร์สเรียน | TechNews';
  let description = 'รวมคอร์สเรียนออนไลน์ด้านเทคโนโลยี พัฒนาทักษะด้วยคอร์สคุณภาพจากผู้เชี่ยวชาญ';

  if (q) {
    title = `ค้นหา "${q}" - คอร์สเรียน | TechNews`;
    description = `ผลการค้นหาคอร์สเรียน "${q}" บน TechNews - เรียนรู้ทักษะด้านเทคโนโลยีที่จำเป็น`;
  } else if (level) {
    const levelLabels: Record<string, string> = {
      BEGINNER: 'ระดับเริ่มต้น',
      INTERMEDIATE: 'ระดับกลาง',
      ADVANCED: 'ระดับสูง',
    };
    title = `คอร์ส${levelLabels[level] || ''} | TechNews`;
    description = `คอร์สเรียน${levelLabels[level] || ''} ด้านเทคโนโลยี - พัฒนาทักษะให้เติบโตในอาชีพ`;
  } else if (free) {
    title = 'คอร์สเรียนฟรี | TechNews';
    description = 'คอร์สเรียนออนไลน์ฟรีด้านเทคโนโลยี - เริ่มต้นเรียนรู้ได้ทันทีไม่มีค่าใช้จ่าย';
  }

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: 'https://technews.example.com/courses',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

// ฟังก์ชันดึงข้อมูลคอร์ส (SSR)
async function getCourses(params: {
  page?: number;
  limit?: number;
  q?: string;
  level?: CourseLevel;
  free?: boolean;
}): Promise<{ courses: Course[]; meta: PaginationMeta }> {
  const API_BASE_URL = process.env.API_URL || 'http://localhost:8080/api/v1';
  
  // สร้าง query string
  const searchParams = new URLSearchParams();
  searchParams.set('page', String(params.page || 1));
  searchParams.set('limit', String(params.limit || 12));
  
  if (params.q) {
    searchParams.set('q', params.q);
  }
  if (params.level) {
    searchParams.set('level', params.level);
  }
  if (params.free) {
    searchParams.set('free', 'true');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/public/courses?${searchParams.toString()}`, {
      next: { revalidate: 60 }, // revalidate ทุก 60 วินาที
    });

    if (!response.ok) {
      throw new Error('Failed to fetch courses');
    }

    const data: ApiResponse<Course[]> = await response.json();
    return {
      courses: data.data,
      meta: data.meta || { page: 1, limit: 12, total: 0, totalPages: 0 },
    };
  } catch (error) {
    console.error('Error fetching courses:', error);
    return {
      courses: [],
      meta: { page: 1, limit: 12, total: 0, totalPages: 0 },
    };
  }
}

// Props ของ page
interface CoursesPageProps {
  searchParams: Promise<{
    page?: string;
    q?: string;
    level?: CourseLevel;
    free?: string;
  }>;
}

// Skeleton component สำหรับแสดงขณะโหลด
function CourseGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden animate-pulse"
        >
          {/* รูปภาพ Skeleton */}
          <div className="aspect-video bg-gray-200" />
          
          {/* เนื้อหา Skeleton */}
          <div className="p-4">
            <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-1" />
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-3" />
            <div className="flex justify-between items-center">
              <div className="h-4 bg-gray-200 rounded w-20" />
              <div className="h-4 bg-gray-200 rounded w-16" />
            </div>
            <div className="h-10 bg-gray-200 rounded w-full mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Pagination component
function Pagination({
  currentPage,
  totalPages,
  baseUrl,
}: {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}) {
  if (totalPages <= 1) return null;

  // สร้าง array ของหมายเลขหน้า
  const pages: (number | 'ellipsis')[] = [];
  const showEllipsis = totalPages > 7;

  if (showEllipsis) {
    if (currentPage <= 3) {
      pages.push(1, 2, 3, 4, 'ellipsis', totalPages);
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages);
    }
  } else {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  }

  return (
    <nav className="flex justify-center mt-8" aria-label="Pagination">
      <ul className="flex items-center gap-1">
        {/* ปุ่มก่อนหน้า */}
        <li>
          <a
            href={currentPage > 1 ? `${baseUrl}page=${currentPage - 1}` : '#'}
            className={`px-3 py-2 rounded-lg text-sm font-medium ${
              currentPage === 1
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
            aria-disabled={currentPage === 1}
          >
            ก่อนหน้า
          </a>
        </li>

        {/* หมายเลขหน้า */}
        {pages.map((page, index) => (
          <li key={index}>
            {page === 'ellipsis' ? (
              <span className="px-3 py-2 text-gray-400">...</span>
            ) : (
              <a
                href={`${baseUrl}page=${page}`}
                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                  currentPage === page
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </a>
            )}
          </li>
        ))}

        {/* ปุ่มถัดไป */}
        <li>
          <a
            href={currentPage < totalPages ? `${baseUrl}page=${currentPage + 1}` : '#'}
            className={`px-3 py-2 rounded-lg text-sm font-medium ${
              currentPage === totalPages
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
            aria-disabled={currentPage === totalPages}
          >
            ถัดไป
          </a>
        </li>
      </ul>
    </nav>
  );
}

/**
 * หน้า Course List (SSR)
 * แสดง CourseCard grid, pagination
 * Suspense + Skeleton while loading
 * แสดง published courses เท่านั้น
 */
export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  // รอ searchParams (Next.js 15)
  const params = await searchParams;
  
  const page = parseInt(params.page || '1', 10);
  const q = params.q;
  const level = params.level;
  const free = params.free === 'true';

  // ดึงข้อมูลคอร์ส
  const { courses, meta } = await getCourses({
    page,
    limit: 12,
    q,
    level,
    free,
  });

  // สร้าง base URL สำหรับ pagination
  const baseUrlParams = new URLSearchParams();
  if (q) baseUrlParams.set('q', q);
  if (level) baseUrlParams.set('level', level);
  if (free) baseUrlParams.set('free', 'true');
  const baseUrl = `/courses?${baseUrlParams.toString()}${baseUrlParams.toString() ? '&' : ''}`;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">คอร์สเรียน</h1>
        <p className="text-gray-600">
          พัฒนาทักษะด้านเทคโนโลยีด้วยคอร์สคุณภาพจากผู้เชี่ยวชาญ
        </p>
      </div>

      {/* Filters */}
      <Suspense fallback={<div className="h-16 bg-gray-100 rounded-lg animate-pulse mb-8" />}>
        <CourseFilters className="mb-8" />
      </Suspense>

      {/* Results Summary */}
      {meta.total > 0 && (
        <p className="text-sm text-gray-500 mb-4">
          พบ {meta.total.toLocaleString('th-TH')} คอร์ส
          {q && <span> สำหรับ "{q}"</span>}
        </p>
      )}

      {/* Course Grid */}
      <Suspense fallback={<CourseGridSkeleton />}>
        {courses.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              baseUrl={baseUrl}
            />
          </>
        ) : (
          // Empty State
          <div className="text-center py-16">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              ไม่พบคอร์ส
            </h2>
            <p className="text-gray-500 mb-4">
              {q
                ? `ไม่พบคอร์สที่ตรงกับ "${q}"`
                : 'ยังไม่มีคอร์สในขณะนี้'}
            </p>
            {(q || level || free) && (
              <a
                href="/courses"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                ดูคอร์สทั้งหมด
              </a>
            )}
          </div>
        )}
      </Suspense>
    </div>
  );
}
