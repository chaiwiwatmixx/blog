import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { api } from '@/lib/api';
import { Article, Category } from '@/types';
import ArticleGrid from '@/components/news/ArticleGrid';
import Breadcrumb, { createCategoryBreadcrumb } from '@/components/news/Breadcrumb';
import { SITE_NAME, SITE_URL } from '@/lib/constants';

// ISR Revalidate - สร้างหน้าใหม่ทุก 60 วินาที
export const revalidate = 60;

// ฟังก์ชันดึงข้อมูลหมวดหมู่
async function getCategory(slug: string): Promise<Category | null> {
  try {
    // ดึงข้อมูลหมวดหมู่ทั้งหมดแล้วหา slug ที่ตรงกัน
    const response = await api.get('/public/categories');
    const categories = response.data.data || [];
    return categories.find((cat: Category) => cat.slug === slug) || null;
  } catch {
    return null;
  }
}

// ฟังก์ชันดึงบทความในหมวดหมู่
async function getArticlesByCategory(slug: string): Promise<Article[]> {
  try {
    const response = await api.get(`/public/categories/${slug}/articles?limit=12`);
    return response.data.data || [];
  } catch {
    return [];
  }
}

// Generate metadata แบบ dynamic สำหรับ SEO
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const category = await getCategory(params.slug);

  // ถ้าไม่พบหมวดหมู่
  if (!category) {
    return {
      title: `ไม่พบหมวดหมู่ | ${SITE_NAME}`,
      description: 'หมวดหมู่ที่คุณค้นหาไม่มีอยู่ในระบบ',
    };
  }

  // สร้าง URL เต็มของหมวดหมู่
  const categoryUrl = `${SITE_URL}/category/${category.slug}`;

  return {
    title: `${category.name} | ${SITE_NAME}`,
    description: category.description || `บทความในหมวดหมู่ ${category.name}`,
    keywords: [category.name, 'เทคโนโลยี', 'ข่าวไอที', 'Tech News'],
    // Open Graph metadata
    openGraph: {
      type: 'website',
      url: categoryUrl,
      title: `${category.name} | ${SITE_NAME}`,
      description: category.description || `บทความในหมวดหมู่ ${category.name}`,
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
      title: `${category.name} | ${SITE_NAME}`,
      description: category.description || `บทความในหมวดหมู่ ${category.name}`,
      images: [`${SITE_URL}/images/og-default.jpg`],
    },
    // Canonical URL
    alternates: {
      canonical: categoryUrl,
    },
  };
}

/**
 * หน้าหมวดหมู่บทความ (Category Page)
 * แสดงบทความทั้งหมดในหมวดหมู่ที่เลือก
 */
export default async function CategoryPage({
  params,
}: {
  params: { slug: string };
}) {
  const [category, articles] = await Promise.all([
    getCategory(params.slug),
    getArticlesByCategory(params.slug),
  ]);

  if (!category) {
    notFound();
  }

  // Breadcrumb items
  const breadcrumbItems = createCategoryBreadcrumb(category.name);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} />

      {/* Category Header */}
      <div className="mt-6 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          {category.name}
        </h1>
        {category.description && (
          <p className="text-gray-600 mt-2 max-w-2xl">
            {category.description}
          </p>
        )}
        <p className="text-sm text-gray-500 mt-2">
          {articles.length} บทความ
        </p>
      </div>

      {/* Articles Grid */}
      <ArticleGrid
        articles={articles}
        columns={3}
        variant="default"
        emptyMessage={`ยังไม่มีบทความในหมวดหมู่ ${category.name}`}
      />
    </div>
  );
}
