import React from 'react';
import Link from 'next/link';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { IMAGE_SIZES } from '@/lib/image-sizes';
import { Article } from '@/types';
import { formatDateShort, truncate } from '@/lib/utils';

// อินเตอร์เฟซสำหรับ props ของ ArticleCard
interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'horizontal' | 'compact';
}

/**
 * คอมโพเนนต์ ArticleCard สำหรับแสดงบทความในรูปแบบการ์ด
 * รองรับหลายรูปแบบ: default (แนวตั้ง), horizontal (แนวนอน), compact (กะทัดรัด)
 */
export default function ArticleCard({
  article,
  variant = 'default',
}: ArticleCardProps) {
  // รูปภาพ placeholder ถ้าบทความไม่มีรูป
  const placeholderImage = '/images/placeholder-article.jpg';

  // แปลง variant เป็น class names
  const variantStyles = {
    default: {
      container: 'flex flex-col',
      imageWrapper: 'aspect-video relative',
      content: 'p-4',
      title: 'text-lg font-semibold line-clamp-2',
      excerpt: 'text-sm text-gray-600 line-clamp-2 mt-2',
    },
    horizontal: {
      container: 'flex flex-col sm:flex-row',
      imageWrapper: 'aspect-video sm:aspect-square sm:w-48 sm:flex-shrink-0 relative',
      content: 'p-4 flex-1',
      title: 'text-lg font-semibold line-clamp-2',
      excerpt: 'text-sm text-gray-600 line-clamp-2 mt-2',
    },
    compact: {
      container: 'flex flex-col',
      imageWrapper: 'aspect-video relative',
      content: 'p-3',
      title: 'text-base font-semibold line-clamp-2',
      excerpt: 'hidden',
    },
  };

  const styles = variantStyles[variant];

  return (
    <article
      className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 ${styles.container}`}
    >
      {/* รูปภาพบทความ - ใช้ lazy loading และ blur placeholder */}
      <Link href={`/news/${article.slug}`} className={`block ${styles.imageWrapper}`}>
        <OptimizedImage
          src={article.imageUrl || placeholderImage}
          alt={article.title}
          fill
          className="object-cover"
          sizes={IMAGE_SIZES.CARD}
          lazy={true}
          useBlurPlaceholder={true}
        />
      </Link>

      {/* เนื้อหาบทความ */}
      <div className={styles.content}>
        {/* หมวดหมู่ */}
        {article.category && (
          <Link
            href={`/category/${article.category.slug}`}
            className="inline-block text-xs font-medium text-primary-600 hover:text-primary-700 mb-2"
          >
            {article.category.name}
          </Link>
        )}

        {/* ชื่อบทความ */}
        <h3 className={styles.title}>
          <Link
            href={`/news/${article.slug}`}
            className="text-gray-900 hover:text-primary-600 transition-colors"
          >
            {article.title}
          </Link>
        </h3>

        {/* บทคัดย่อ (ยกเว้น compact) */}
        {variant !== 'compact' && (
          <p className={styles.excerpt}>
            {truncate(article.excerpt, 120)}
          </p>
        )}

        {/* ข้อมูลเพิ่มเติม: วันที่, จำนวนเข้าชม */}
        <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
          <time dateTime={article.publishedAt || article.createdAt}>
            {formatDateShort(article.publishedAt || article.createdAt)}
          </time>
          <span className="flex items-center gap-1">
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
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            {article.views.toLocaleString('th-TH')}
          </span>
        </div>

        {/* Tags (ยกเว้น compact) */}
        {variant !== 'compact' && article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {article.tags.slice(0, 3).map((tag) => (
              <Link
                key={tag.id}
                href={`/tag/${tag.slug}`}
                className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
              >
                #{tag.name}
              </Link>
            ))}
            {article.tags.length > 3 && (
              <span className="text-xs px-2 py-1 text-gray-500">
                +{article.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
