import React from 'react';
import { api } from '@/lib/api';
import { Article } from '@/types';
import ArticleGrid from '@/components/news/ArticleGrid';
import Breadcrumb from '@/components/news/Breadcrumb';

// Metadata สำหรับ SEO
export const metadata = {
  title: 'ข่าวทั้งหมด | TechNews',
  description: 'รวมบทความและข่าวสารเทคโนโลยีทั้งหมด',
};

// ฟังก์ชันดึงข้อมูลบทความทั้งหมด
async function getArticles(): Promise<Article[]> {
  try {
    const response = await api.get('/public/articles?limit=12&page=1');
    return response.data.data || [];
  } catch {
    return [];
  }
}

/**
 * หน้ารายการบทความทั้งหมด (Article List Page)
 * แสดงบทความล่าสุดเรียงตามเวลาเผยแพร่
 */
export default async function NewsPage() {
  const articles = await getArticles();

  // Breadcrumb items
  const breadcrumbItems = [
    { label: 'ข่าวทั้งหมด' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Header */}
      <div className="mt-6 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          ข่าวทั้งหมด
        </h1>
        <p className="text-gray-600 mt-2">
          รวมบทความและข่าวสารเทคโนโลยีล่าสุด
        </p>
      </div>

      {/* Article Grid */}
      <ArticleGrid
        articles={articles}
        columns={3}
        variant="default"
        emptyMessage="ยังไม่มีบทความ"
      />

      {/* Load More Button (ถ้ามีบทความมากกว่า 12) */}
      {articles.length >= 12 && (
        <div className="mt-12 text-center">
          <button className="px-8 py-3 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors">
            โหลดเพิ่มเติม
          </button>
        </div>
      )}
    </div>
  );
}
