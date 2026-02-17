import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

// อินเตอร์เฟซสำหรับรายการ breadcrumb
interface BreadcrumbItem {
  label: string;
  href?: string;
}

// อินเตอร์เฟซสำหรับ props ของ Breadcrumb
interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * คอมโพเนนต์ Breadcrumb สำหรับแสดงเส้นทางนำทาง
 * รองรับ structured data สำหรับ SEO (JSON-LD)
 * 
 * ตัวอย่างการใช้งาน:
 * <Breadcrumb items={[
 *   { label: 'หน้าแรก', href: '/' },
 *   { label: 'ข่าวทั้งหมด', href: '/news' },
 *   { label: 'ชื่อบทความ' }, // ไม่มี href = หน้าปัจจุบัน
 * ]} />
 */
export default function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  // สร้าง structured data สำหรับ SEO (BreadcrumbList)
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: item.href ? `${process.env.NEXT_PUBLIC_APP_URL || ''}${item.href}` : undefined,
    })),
  };

  return (
    <>
      {/* JSON-LD Structured Data สำหรับ SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className={`py-4 ${className}`}
      >
        <ol className="flex flex-wrap items-center space-x-2 text-sm">
          {/* หน้าแรก (Home) - แสดงเสมอ */}
          <li className="flex items-center">
            <Link
              href="/"
              className="flex items-center text-gray-500 hover:text-primary-600 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="sr-only">หน้าแรก</span>
            </Link>
          </li>

          {/* รายการ breadcrumb */}
          {items.map((item, index) => (
            <li key={index} className="flex items-center">
              <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
              
              {item.href ? (
                // ลิงก์ที่สามารถคลิกได้
                <Link
                  href={item.href}
                  className="text-gray-500 hover:text-primary-600 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                // หน้าปัจจุบัน (ไม่มีลิงก์)
                <span
                  className="text-gray-900 font-medium"
                  aria-current="page"
                >
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/**
 * Helper function สำหรับสร้าง breadcrumb items สำหรับหน้าบทความ
 */
export function createArticleBreadcrumb(
  articleTitle: string,
  categoryName?: string,
  categorySlug?: string
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { label: 'ข่าวทั้งหมด', href: '/news' },
  ];

  if (categoryName && categorySlug) {
    items.push({
      label: categoryName,
      href: `/category/${categorySlug}`,
    });
  }

  items.push({ label: articleTitle });

  return items;
}

/**
 * Helper function สำหรับสร้าง breadcrumb items สำหรับหน้าหมวดหมู่
 */
export function createCategoryBreadcrumb(categoryName: string): BreadcrumbItem[] {
  return [
    { label: 'ข่าวทั้งหมด', href: '/news' },
    { label: categoryName },
  ];
}

/**
 * Helper function สำหรับสร้าง breadcrumb items สำหรับหน้า Tag
 */
export function createTagBreadcrumb(tagName: string): BreadcrumbItem[] {
  return [
    { label: 'ข่าวทั้งหมด', href: '/news' },
    { label: `#${tagName}` },
  ];
}

/**
 * Helper function สำหรับสร้าง breadcrumb items สำหรับหน้าค้นหา
 */
export function createSearchBreadcrumb(query: string): BreadcrumbItem[] {
  return [
    { label: `ผลการค้นหา: "${query}"` },
  ];
}
