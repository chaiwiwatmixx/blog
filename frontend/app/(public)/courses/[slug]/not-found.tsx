import React from 'react';
import Link from 'next/link';
import { getPublicCourses } from '@/lib/course-api';
import CourseCard from '@/components/course/CourseCard';
import { Course } from '@/types';

/**
 * Not Found Page สำหรับ Course Detail
 * แสดงเมื่อไม่พบคอร์ส หรือคอร์สอยู่ในสถานะ DRAFT
 * พร้อมแสดงคอร์สแนะนำให้ผู้ใช้เลือกดูต่อ
 */
export default async function CourseNotFound() {
  // ดึงคอร์สแนะนำสำหรับแสดง (4 คอร์สล่าสุด)
  let recommendedCourses: Course[] = [];
  try {
    const response = await getPublicCourses(undefined, 1, 4);
    recommendedCourses = response.courses;
  } catch {
    // ถ้าดึงข้อมูลไม่ได้ ให้แสดงหน้า not found โดยไม่มีคอร์สแนะนำ
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-16">
        {/* 404 Content */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          {/* Icon */}
          <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-12 h-12 text-primary-600"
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
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            ไม่พบคอร์สที่ต้องการ
          </h1>

          {/* Description */}
          <p className="text-gray-600 mb-8 text-lg">
            คอร์สที่คุณกำลังค้นหาอาจถูกลบ ย้าย หรือยังไม่เผยแพร่
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              ดูคอร์สทั้งหมด
            </Link>

            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 bg-white text-gray-700 font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              กลับหน้าแรก
            </Link>
          </div>
        </div>

        {/* Recommended Courses Section */}
        {recommendedCourses.length > 0 && (
          <div className="mt-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                คอร์สแนะนำ
              </h2>
              <p className="text-gray-600">
                คอร์สที่น่าสนใจที่คุณอาจชอบ
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedCourses.map((course: Course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        )}

        {/* Search Suggestion */}
        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-4">
            หรือลองค้นหาคอร์สที่คุณสนใจ
          </p>
          <Link
            href="/courses"
            className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            ค้นหาคอร์ส
          </Link>
        </div>
      </div>
    </div>
  );
}
