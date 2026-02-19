import { SkeletonArticleCard } from '@/components/ui/Skeleton';

/**
 * Loading skeleton สำหรับหน้าผลการค้นหา
 * แสดงขณะรอโหลดผลการค้นหา
 */
export default function SearchLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search Box Skeleton */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="flex gap-4">
          <div className="flex-1 h-12 bg-gray-200 rounded-lg animate-pulse" />
          <div className="w-24 h-12 bg-gray-200 rounded-lg animate-pulse" />
        </div>
      </div>

      {/* Search Results Header Skeleton */}
      <div className="mb-6">
        <div className="h-6 w-48 bg-gray-200 rounded animate-pulse mb-2" />
        <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
      </div>

      {/* Search Results Grid Skeleton */}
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
