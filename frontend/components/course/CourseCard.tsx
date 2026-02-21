import React from 'react';
import Link from 'next/link';
import OptimizedImage from '@/components/ui/OptimizedImage';
import CourseLevelBadge from './CourseLevelBadge';
import { IMAGE_SIZES } from '@/lib/image-sizes';
import { Course } from '@/types';

// อินเตอร์เฟซสำหรับ props ของ CourseCard
interface CourseCardProps {
  course: Course;
  variant?: 'default' | 'compact';
}

/**
 * ฟอร์แมตราคาคอร์ส
 * ถ้าราคา 0 แสดงเป็น "ฟรี"
 * ถ้ามีราคา แสดงเป็น "฿X,XXX"
 */
function formatPrice(price: string | number): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (numPrice === 0) {
    return 'ฟรี';
  }
  return `฿${numPrice.toLocaleString('th-TH')}`;
}

/**
 * ฟอร์แมตระยะเวลาเรียน
 * แสดงเป็น "X ชั่วโมง" หรือ "X นาที"
 */
function formatDuration(duration: string | null): string {
  if (!duration) return '';
  return duration;
}

/**
 * คอมโพเนนต์ CourseCard สำหรับแสดงคอร์สในรูปแบบการ์ด
 * แสดง: cover (next/image), title, price, level badge, totalDuration, CTA button
 * คลิก → navigate ไปหน้า /courses/[slug]
 */
export default function CourseCard({
  course,
  variant = 'default',
}: CourseCardProps) {
  // รูปภาพ placeholder ถ้าคอร์สไม่มีรูป
  const placeholderImage = '/images/placeholder-course.jpg';
  
  // ตรวจสอบว่าเป็นคอร์สฟรีหรือไม่
  const isFree = parseFloat(course.price) === 0;

  // แปลง variant เป็น class names
  const variantStyles = {
    default: {
      container: 'flex flex-col',
      imageWrapper: 'aspect-video relative',
      content: 'p-4',
      title: 'text-lg font-semibold line-clamp-2',
      description: 'text-sm text-gray-600 line-clamp-2 mt-2',
    },
    compact: {
      container: 'flex flex-col',
      imageWrapper: 'aspect-video relative',
      content: 'p-3',
      title: 'text-base font-semibold line-clamp-2',
      description: 'hidden',
    },
  };

  const styles = variantStyles[variant];

  return (
    <article
      className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 ${styles.container}`}
    >
      {/* รูปภาพคอร์ส - ใช้ lazy loading และ blur placeholder */}
      <Link href={`/courses/${course.slug}`} className={`block ${styles.imageWrapper}`}>
        <OptimizedImage
          src={course.coverImageUrl || placeholderImage}
          alt={course.title}
          fill
          className="object-cover"
          sizes={IMAGE_SIZES.CARD}
          lazy={true}
          useBlurPlaceholder={true}
        />
        {/* Level Badge - แสดงมุมบนซ้ายของรูป */}
        <div className="absolute top-2 left-2">
          <CourseLevelBadge level={course.level} size="sm" />
        </div>
      </Link>

      {/* เนื้อหาคอร์ส */}
      <div className={styles.content}>
        {/* ชื่อคอร์ส */}
        <h3 className={styles.title}>
          <Link
            href={`/courses/${course.slug}`}
            className="text-gray-900 hover:text-primary-600 transition-colors"
          >
            {course.title}
          </Link>
        </h3>

        {/* รายละเอียดสั้น (ยกเว้น compact) */}
        {variant !== 'compact' && course.shortDescription && (
          <p className={styles.description}>
            {course.shortDescription}
          </p>
        )}

        {/* ข้อมูลเพิ่มเติม: ระยะเวลา, ราคา */}
        <div className="flex items-center justify-between mt-3">
          {/* ระยะเวลาเรียน */}
          {course.totalDuration && (
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {formatDuration(course.totalDuration)}
            </span>
          )}

          {/* ราคา */}
          <span
            className={`text-sm font-semibold ${
              isFree ? 'text-green-600' : 'text-primary-600'
            }`}
          >
            {formatPrice(course.price)}
          </span>
        </div>

        {/* CTA Button */}
        <Link
          href={`/courses/${course.slug}`}
          className="mt-4 block w-full text-center py-2 px-4 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
        >
          ดูรายละเอียด
        </Link>
      </div>
    </article>
  );
}
