import React from 'react';
import Link from 'next/link';
import CourseCard from './CourseCard';
import { Course } from '@/types';

// อินเตอร์เฟซสำหรับ props ของ RelatedCourses
interface RelatedCoursesProps {
  courses: Course[];
  currentCourseSlug: string;
  maxCourses?: number;
}

/**
 * คอมโพเนนต์ RelatedCourses สำหรับแสดงคอร์สที่เกี่ยวข้อง
 * - แสดง 3-4 CourseCard (reuse)
 * - ถ้าไม่มี related → ไม่แสดง section
 */
export default function RelatedCourses({
  courses,
  currentCourseSlug,
  maxCourses = 4,
}: RelatedCoursesProps) {
  // กรองคอร์สปัจจุบันออก และจำกัดจำนวน
  const relatedCourses = courses
    .filter((course) => course.slug !== currentCourseSlug)
    .slice(0, maxCourses);

  // ถ้าไม่มีคอร์สที่เกี่ยวข้อง - ไม่แสดง section
  if (relatedCourses.length === 0) {
    return null;
  }

  return (
    <section className="mt-12">
      {/* หัวข้อ Section */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center">
          <svg
            className="w-5 h-5 mr-2 text-primary-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          คอร์สที่เกี่ยวข้อง
        </h2>

        {/* ลิงก์ดูทั้งหมด - แสดงถ้ามีมากกว่า maxCourses */}
        {courses.length > maxCourses && (
          <Link
            href="/courses"
            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center"
          >
            ดูทั้งหมด
            <svg
              className="w-4 h-4 ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        )}
      </div>

      {/* Grid ของ CourseCard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {relatedCourses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            variant="compact"
          />
        ))}
      </div>
    </section>
  );
}
