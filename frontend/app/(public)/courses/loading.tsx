import React from 'react';

/**
 * Loading component สำหรับหน้า Course List
 * แสดง skeleton ขณะรอโหลดข้อมูล
 */
export default function CoursesLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header Skeleton */}
      <div className="mb-8">
        <div className="h-9 bg-gray-200 rounded w-48 mb-2 animate-pulse" />
        <div className="h-5 bg-gray-200 rounded w-96 animate-pulse" />
      </div>

      {/* Filters Skeleton */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 mb-8 animate-pulse">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 h-10 bg-gray-200 rounded-lg" />
          <div className="sm:w-40 h-10 bg-gray-200 rounded-lg" />
          <div className="w-28 h-10 bg-gray-200 rounded-lg" />
        </div>
      </div>

      {/* Results Summary Skeleton */}
      <div className="h-5 bg-gray-200 rounded w-32 mb-4 animate-pulse" />

      {/* Course Grid Skeleton */}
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
    </div>
  );
}
