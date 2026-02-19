import React from 'react';
import { Metadata } from 'next';
import { api } from '@/lib/api';
import { Article } from '@/types';
import ArticleGrid from '@/components/news/ArticleGrid';
import SearchBox from '@/components/news/SearchBox';
import Breadcrumb, { createSearchBreadcrumb } from '@/components/news/Breadcrumb';
import { SITE_NAME, SITE_URL } from '@/lib/constants';

// ISR Revalidate - สร้างหน้าใหม่ทุก 60 วินาที
export const revalidate = 60;

// ฟังก์ชันค้นหาบทความ
async function searchArticles(query: string): Promise<Article[]> {
  if (!query.trim()) return [];

  try {
    const response = await api.get(`/public/search?q=${encodeURIComponent(query)}&limit=12`);
    return response.data.data || [];
  } catch {
    return [];
  }
}

// Generate metadata แบบ dynamic สำหรับ SEO
export async function generateMetadata({
  searchParams,
}: {
  searchParams: { q?: string };
}): Promise<Metadata> {
  const query = searchParams.q || '';
  const searchUrl = query ? `${SITE_URL}/search?q=${encodeURIComponent(query)}` : `${SITE_URL}/search`;

  return {
    title: query ? `ผลการค้นหา: "${query}" | ${SITE_NAME}` : `ค้นหา | ${SITE_NAME}`,
    description: query
      ? `ผลการค้นหาสำหรับ "${query}" บน ${SITE_NAME}`
      : 'ค้นหาข่าวและบทความเทคโนโลยี',
    keywords: query ? [query, 'ค้นหา', 'เทคโนโลยี'] : ['ค้นหา', 'เทคโนโลยี', 'ข่าวไอที'],
    // Open Graph metadata
    openGraph: {
      type: 'website',
      url: searchUrl,
      title: query ? `ผลการค้นหา: "${query}" | ${SITE_NAME}` : `ค้นหา | ${SITE_NAME}`,
      description: query
        ? `ผลการค้นหาสำหรับ "${query}" บน ${SITE_NAME}`
        : 'ค้นหาข่าวและบทความเทคโนโลยี',
      siteName: SITE_NAME,
      locale: 'th_TH',
      images: [
        {
          url: `${SITE_URL}/images/og-default.jpg`,
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ],
    },
    // Twitter Card metadata
    twitter: {
      card: 'summary_large_image',
      title: query ? `ผลการค้นหา: "${query}" | ${SITE_NAME}` : `ค้นหา | ${SITE_NAME}`,
      description: query
        ? `ผลการค้นหาสำหรับ "${query}" บน ${SITE_NAME}`
        : 'ค้นหาข่าวและบทความเทคโนโลยี',
      images: [`${SITE_URL}/images/og-default.jpg`],
    },
    // Canonical URL
    alternates: {
      canonical: searchUrl,
    },
  };
}

/**
 * หน้าค้นหา (Search Page)
 * แสดงผลการค้นหาบทความตามคำค้น
 */
export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q || '';
  const articles = await searchArticles(query);

  // Breadcrumb items
  const breadcrumbItems = query
    ? createSearchBreadcrumb(query)
    : [{ label: 'ค้นหา' }];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Search Header */}
      <div className="mt-6 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          {query ? `ผลการค้นหา: "${query}"` : 'ค้นหาข่าว'}
        </h1>

        {/* Search Box */}
        <div className="max-w-2xl">
          <SearchBox
            initialQuery={query}
            placeholder="พิมพ์คำค้นหา..."
            size="lg"
            autoFocus={!query}
          />
        </div>
      </div>

      {/* Search Results */}
      {query && (
        <div className="mt-8">
          <p className="text-gray-600 mb-4">
            พบ {articles.length} ผลลัพธ์
          </p>

          <ArticleGrid
            articles={articles}
            columns={3}
            variant="default"
            emptyMessage={`ไม่พบบทความที่ตรงกับ "${query}"`}
          />
        </div>
      )}

      {/* Initial State - คำแนะนำการค้นหา */}
      {!query && (
        <div className="mt-8 bg-gray-50 rounded-xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            คำแนะนำการค้นหา
          </h2>
          <ul className="space-y-2 text-gray-600">
            <li>• ใช้คำสำคัญ เช่น "AI", "React", "Startup"</li>
            <li>• ค้นหาตามหมวดหมู่ได้ที่เมนูด้านบน</li>
            <li>• ลองค้นหาด้วยชื่อบริษัท เช่น "Google", "Apple"</li>
          </ul>
        </div>
      )}
    </div>
  );
}
