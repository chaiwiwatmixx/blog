import React from 'react';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { Article, Tag } from '@/types';
import ArticleGrid from '@/components/news/ArticleGrid';
import Breadcrumb, { createTagBreadcrumb } from '@/components/news/Breadcrumb';
import { Tag as TagIcon } from 'lucide-react';

// ฟังก์ชันดึงข้อมูลแท็ก
async function getTag(slug: string): Promise<Tag | null> {
  try {
    // ดึงข้อมูลแท็กทั้งหมดแล้วหา slug ที่ตรงกัน
    const response = await api.get('/public/tags');
    const tags = response.data.data || [];
    return tags.find((tag: Tag) => tag.slug === slug) || null;
  } catch {
    return null;
  }
}

// ฟังก์ชันดึงบทความที่มีแท็กนี้
async function getArticlesByTag(slug: string): Promise<Article[]> {
  try {
    const response = await api.get(`/public/tags/${slug}/articles?limit=12`);
    return response.data.data || [];
  } catch {
    return [];
  }
}

// Generate metadata แบบ dynamic
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const tag = await getTag(params.slug);

  if (!tag) {
    return {
      title: 'ไม่พบแท็ก | TechNews',
    };
  }

  return {
    title: `แท็ก: ${tag.name} | TechNews`,
    description: `บทความที่มีแท็ก ${tag.name}`,
  };
}

/**
 * หน้าแท็กบทความ (Tag Page)
 * แสดงบทความทั้งหมดที่มีแท็กที่เลือก
 */
export default async function TagPage({
  params,
}: {
  params: { slug: string };
}) {
  const [tag, articles] = await Promise.all([
    getTag(params.slug),
    getArticlesByTag(params.slug),
  ]);

  if (!tag) {
    notFound();
  }

  // Breadcrumb items
  const breadcrumbItems = createTagBreadcrumb(tag.name);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Tag Header */}
      <div className="mt-6 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center">
            <TagIcon className="w-6 h-6 text-primary-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            {tag.name}
          </h1>
        </div>
        <p className="text-gray-600">{articles.length} บทความ</p>
      </div>

      {/* Articles Grid */}
      <ArticleGrid
        articles={articles}
        columns={3}
        variant="default"
        emptyMessage={`ยังไม่มีบทความที่มีแท็ก ${tag.name}`}
      />
    </div>
  );
}
