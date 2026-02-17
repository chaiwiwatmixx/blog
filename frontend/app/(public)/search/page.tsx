import React from 'react';
import { api } from '@/lib/api';
import { Article } from '@/types';
import ArticleGrid from '@/components/news/ArticleGrid';
import SearchBox from '@/components/news/SearchBox';
import Breadcrumb, { createSearchBreadcrumb } from '@/components/news/Breadcrumb';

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

// Generate metadata แบบ dynamic
export async function generateMetadata({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q || '';

  return {
    title: query ? `ผลการค้นหา: "${query}" | TechNews` : 'ค้นหา | TechNews',
    description: query
      ? `ผลการค้นหาสำหรับ "${query}" บน TechNews`
      : 'ค้นหาข่าวและบทความเทคโนโลยี',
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
