import React from 'react';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { Instructor } from '@/types';
import { cn } from '@/lib/utils';

// อินเตอร์เฟซสำหรับ props ของ InstructorCard
interface InstructorCardProps {
  instructor: Instructor;
  variant?: 'default' | 'compact';
  className?: string;
}

/**
 * คอมโพเนนต์ InstructorCard สำหรับแสดงข้อมูลผู้สอน
 * - avatar (next/image)
 * - name
 * - bio (rich text render - reuse ArticleContent pattern)
 */
export default function InstructorCard({
  instructor,
  variant = 'default',
  className,
}: InstructorCardProps) {
  // รูปภาพ placeholder ถ้าผู้สอนไม่มีรูป
  const placeholderAvatar = '/images/placeholder-avatar.jpg';

  // แสดงแบบ compact (เล็ก)
  if (variant === 'compact') {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        {/* Avatar ขนาดเล็ก */}
        <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
          <OptimizedImage
            src={instructor.avatarUrl || placeholderAvatar}
            alt={instructor.name}
            fill
            className="object-cover"
            sizes="40px"
            lazy={true}
            useBlurPlaceholder={true}
          />
        </div>

        {/* ชื่อผู้สอน */}
        <span className="text-sm font-medium text-gray-900">
          {instructor.name}
        </span>
      </div>
    );
  }

  // แสดงแบบ default (ปกติ)
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-100 p-6',
        className
      )}
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative w-20 h-20 rounded-full overflow-hidden flex-shrink-0">
          <OptimizedImage
            src={instructor.avatarUrl || placeholderAvatar}
            alt={instructor.name}
            fill
            className="object-cover"
            sizes="80px"
            lazy={true}
            useBlurPlaceholder={true}
          />
        </div>

        {/* ข้อมูลผู้สอน */}
        <div className="flex-1 min-w-0">
          {/* Label */}
          <span className="text-xs font-medium text-primary-600 uppercase tracking-wide">
            ผู้สอน
          </span>

          {/* ชื่อ */}
          <h3 className="text-lg font-semibold text-gray-900 mt-1">
            {instructor.name}
          </h3>

          {/* Bio - แสดงเป็น HTML ถ้ามี rich text */}
          {instructor.bio && (
            <div
              className="text-sm text-gray-600 mt-2 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: instructor.bio }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
