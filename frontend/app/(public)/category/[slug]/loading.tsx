import { SkeletonArticleCard } from '@/components/ui/Skeleton';

/**
 * Loading skeleton สำหรับหน้าหมวดหมู่
 * แสดงขณะรอโหลดข้อมูลหมวดหมู่และบทความ
 */
export default function CategoryLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Category Header Skeleton */}
      <div className="mb-8">
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Articles Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonArticleCard key={i} />
        ))}
      </div>

      {/* Pagination Skeleton */}
      <div className="flex justify-center mt-8 gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div 
            key={i} 
            className="w-10 h-10 bg-gray-200 rounded animate-pulse" 
          />
        ))}
      </div>
    </div>
  );
}
