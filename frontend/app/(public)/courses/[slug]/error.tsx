'use client';

/**
 * Error Boundary สำหรับหน้า Course Detail
 * จัดการข้อผิดพลาดที่เกิดขึ้นในโหลดข้อมูลคอร์ส
 * แสดง UI ที่เหมาะสมพร้อมปุ่ม retry
 */

import React from 'react';
import Link from 'next/link';

/**
 * Props สำหรับ Error Component
 */
interface CourseDetailErrorProps {
  /** Error object จาก Next.js */
  error: Error & { digest?: string };
  /** ฟังก์ชัน retry จาก Next.js */
  reset: () => void;
}

/**
 * Error Boundary Component สำหรับหน้า Course Detail
 * แสดงเมื่อเกิดข้อผิดพลาดในการโหลดข้อมูล
 */
export default function CourseDetailError({ error, reset }: CourseDetailErrorProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-10 h-10 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          เกิดข้อผิดพลาด
        </h1>

        {/* Description */}
        <p className="text-gray-600 mb-6">
          ไม่สามารถโหลดข้อมูลคอร์สได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง
        </p>

        {/* Error Message (development only) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mb-6 p-4 bg-gray-100 rounded-lg text-left">
            <p className="text-sm font-mono text-red-600 break-all">
              {error.message}
            </p>
            {error.digest && (
              <p className="text-xs font-mono text-gray-500 mt-2">
                Digest: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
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
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            ลองใหม่
          </button>

          <Link
            href="/courses"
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
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            ดูคอร์สอื่น
          </Link>
        </div>

        {/* Home Link */}
        <div className="mt-6">
          <Link href="/" className="text-primary-600 hover:text-primary-700 text-sm">
            กลับไปหน้าแรก
          </Link>
        </div>
      </div>
    </div>
  );
}
