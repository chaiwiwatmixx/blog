import { SkeletonArticleCard } from '@/components/ui/Skeleton';

/**
 * Loading skeleton สำหรับหน้าแรก (Homepage)
 * แสดงขณะรอโหลดข้อมูลบทความเด่น, ล่าสุด, และยอดนิยม
 */
export default function HomeLoading() {
  return (
    <div className="space-y-12">
      {/* Hero Section Skeleton */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* รูปภาพ Hero */}
          <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-200 animate-pulse" />
          
          {/* ข้อมูล Hero */}
          <div className="space-y-4">
            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
            <div className="h-10 w-3/4 bg-gray-200 rounded animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="flex gap-4">
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="h-12 w-32 bg-gray-200 rounded-lg animate-pulse" />
          </div>
        </div>
      </section>

      {/* Sub Featured Skeleton */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-4">
              <div className="w-40 h-28 bg-gray-200 rounded-lg animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
                <div className="h-5 w-full bg-gray-200 rounded animate-pulse" />
                <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content Grid Skeleton */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* คอลัมน์หลัก - บทความล่าสุด */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div className="h-8 w-40 bg-gray-200 rounded animate-pulse" />
              <div className="h-5 w-24 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <SkeletonArticleCard key={i} />
              ))}
            </div>
          </div>

          {/* Sidebar - บทความยอดนิยม */}
          <aside className="lg:col-span-1">
            <div className="h-8 w-32 bg-gray-200 rounded animate-pulse mb-6" />
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-8 h-8 bg-gray-200 rounded animate-pulse flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 w-16 bg-gray-200 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
