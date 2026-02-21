import React from 'react';

/**
 * Loading component สำหรับหน้า Course Detail
 * แสดง skeleton ขณะรอโหลดข้อมูล
 */
export default function CourseDetailLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section Skeleton */}
      <section className="bg-gradient-to-r from-primary-900 to-primary-700">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* ข้อมูลคอร์ส Skeleton */}
            <div className="animate-pulse">
              {/* Level Badge */}
              <div className="h-6 bg-white/20 rounded-full w-20 mb-4" />

              {/* ชื่อคอร์ส */}
              <div className="h-10 bg-white/20 rounded w-3/4 mb-2" />
              <div className="h-10 bg-white/20 rounded w-1/2 mb-4" />

              {/* รายละเอียดสั้น */}
              <div className="h-5 bg-white/20 rounded w-full mb-2" />
              <div className="h-5 bg-white/20 rounded w-2/3 mb-6" />

              {/* ข้อมูลผู้สอน */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white/20 rounded-full" />
                <div>
                  <div className="h-4 bg-white/20 rounded w-12 mb-1" />
                  <div className="h-5 bg-white/20 rounded w-24" />
                </div>
              </div>

              {/* ราคา */}
              <div className="flex items-center gap-4">
                <div className="h-9 bg-white/20 rounded w-24" />
                <div className="h-5 bg-white/20 rounded w-20" />
              </div>
            </div>

            {/* รูปภาพคอร์ส Skeleton */}
            <div className="aspect-video bg-white/20 rounded-xl animate-pulse" />
          </div>
        </div>
      </section>

      {/* Main Content Skeleton */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* What You'll Learn Skeleton */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-48 mb-4" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-5 h-5 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded flex-1" />
                  </div>
                ))}
              </div>
            </div>

            {/* Curriculum Skeleton */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-40 mb-4" />
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 bg-gray-200 rounded-lg" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Instructor Card Skeleton */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 animate-pulse">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 bg-gray-200 rounded-full" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-16 mb-2" />
                    <div className="h-6 bg-gray-200 rounded w-32 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-2/3 mt-1" />
                  </div>
                </div>
              </div>

              {/* Course Stats Skeleton */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-28 mb-4" />
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="h-4 bg-gray-200 rounded w-20" />
                      <div className="h-4 bg-gray-200 rounded w-16" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
