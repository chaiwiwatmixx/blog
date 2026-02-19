import React from 'react';
import Link from 'next/link';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { Article } from '@/types';
import { formatDateShort } from '@/lib/utils';

// อินเตอร์เฟซสำหรับ props ของ RelatedArticles
interface RelatedArticlesProps {
  articles: Article[];
  currentArticleSlug: string;
  maxArticles?: number;
}

/**
 * คอมโพเนนต์ RelatedArticles สำหรับแสดงบทความที่เกี่ยวข้อง
 * แสดงในรูปแบบรายการแนวตั้ง ด้านข้างหรือด้านล่างบทความ
 */
export default function RelatedArticles({
  articles,
  currentArticleSlug,
  maxArticles = 4,
}: RelatedArticlesProps) {
  // กรองบทความปัจจุบันออก และจำกัดจำนวน
  const relatedArticles = articles
    .filter((article) => article.slug !== currentArticleSlug)
    .slice(0, maxArticles);

  // ถ้าไม่มีบทความที่เกี่ยวข้อง
  if (relatedArticles.length === 0) {
    return null;
  }

  return (
    <section className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <svg
          className="w-5 h-5 mr-2 text-primary-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
          />
        </svg>
        บทความที่เกี่ยวข้อง
      </h2>

      <div className="space-y-4">
        {relatedArticles.map((article) => (
          <article
            key={article.id}
            className="flex gap-4 group"
          >
            {/* รูปภาพขนาดเล็ก - ใช้ lazy loading เพราะเป็น below-the-fold */}
            <Link
              href={`/news/${article.slug}`}
              className="flex-shrink-0 w-24 h-16 relative rounded-lg overflow-hidden"
            >
              <OptimizedImage
                src={article.imageUrl || '/images/placeholder-article.jpg'}
                alt={article.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="96px"
                lazy={true}
                useBlurPlaceholder={true}
              />
            </Link>

            {/* ข้อมูลบทความ */}
            <div className="flex-1 min-w-0">
              {/* หมวดหมู่ */}
              {article.category && (
                <Link
                  href={`/category/${article.category.slug}`}
                  className="text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  {article.category.name}
                </Link>
              )}

              {/* ชื่อบทความ */}
              <h3 className="text-sm font-medium text-gray-900 mt-1 line-clamp-2">
                <Link
                  href={`/news/${article.slug}`}
                  className="hover:text-primary-600 transition-colors"
                >
                  {article.title}
                </Link>
              </h3>

              {/* วันที่เผยแพร่ */}
              <time
                dateTime={article.publishedAt || article.createdAt}
                className="text-xs text-gray-500 mt-1 block"
              >
                {formatDateShort(article.publishedAt || article.createdAt)}
              </time>
            </div>
          </article>
        ))}
      </div>

      {/* ลิงก์ดูทั้งหมด */}
      {articles.length > maxArticles && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Link
            href="/news"
            className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center justify-center"
          >
            ดูบทความทั้งหมด
            <svg
              className="w-4 h-4 ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        </div>
      )}
    </section>
  );
}
