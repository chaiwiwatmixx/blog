import React from 'react';
import { CourseLevel } from '@/types';
import { cn } from '@/lib/utils';

// อินเตอร์เฟซสำหรับ props ของ CourseLevelBadge
interface CourseLevelBadgeProps {
  level: CourseLevel;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// แมปปิ้งสีตามระดับความยาก
const levelStyles: Record<CourseLevel, { bg: string; text: string; label: string }> = {
  BEGINNER: {
    bg: 'bg-green-100',
    text: 'text-green-700',
    label: 'เริ่มต้น',
  },
  INTERMEDIATE: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
    label: 'ปานกลาง',
  },
  ADVANCED: {
    bg: 'bg-red-100',
    text: 'text-red-700',
    label: 'ขั้นสูง',
  },
};

// แมปปิ้งขนาดตาม size prop
const sizeStyles = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
  lg: 'text-base px-3 py-1.5',
};

/**
 * คอมโพเนนต์ CourseLevelBadge สำหรับแสดงระดับความยากของคอร์ส
 * - Beginner (เขียว) - เริ่มต้น
 * - Intermediate (เหลือง) - ปานกลาง
 * - Advanced (แดง) - ขั้นสูง
 */
export default function CourseLevelBadge({
  level,
  size = 'md',
  className,
}: CourseLevelBadgeProps) {
  const style = levelStyles[level];

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        style.bg,
        style.text,
        sizeStyles[size],
        className
      )}
    >
      {style.label}
    </span>
  );
}
