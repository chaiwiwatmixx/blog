import React from 'react';
import Link from 'next/link';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { IMAGE_SIZES } from '@/lib/image-sizes';
import { Metadata } from 'next';
import { api } from '@/lib/api';
import ArticleGrid from '@/components/news/ArticleGrid';
import JsonLd, { createWebSiteSchema } from '@/components/seo/JsonLd';
import { formatDateShort } from '@/lib/utils';
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION } from '@/lib/constants';

// ISR Revalidate - สร้างหน้าใหม่ทุก 60 วินาที
export const revalidate = 60;

// อินเตอร์เฟซสำหรับบทความที่ใช้ในหน้านี้
interface ArticleData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
  views: number;
  category?: {
    name: string;
    slug: string;
  };
}

// Metadata สำหรับ SEO - ใช้ generateMetadata เพื่อรองรับ dynamic metadata
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: {
      default: `${SITE_NAME} - ข่าวเทคโนโลยีล่าสุด`,
      template: `%s | ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    keywords: ['เทคโนโลยี', 'ข่าวไอที', 'Tech News', 'AI', 'Software', 'Startup'],
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    // Open Graph metadata สำหรับ Facebook, LinkedIn
    openGraph: {
      type: 'website',
      locale: 'th_TH',
      url: SITE_URL,
      siteName: SITE_NAME,
      title: `${SITE_NAME} - ข่าวเทคโนโลยีล่าสุด`,
      description: SITE_DESCRIPTION,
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
      title: `${SITE_NAME} - ข่าวเทคโนโลยีล่าสุด`,
      description: SITE_DESCRIPTION,
      images: [`${SITE_URL}/images/og-default.jpg`],
      creator: '@technews',
    },
    // Alternative canonical URL
    alternates: {
      canonical: SITE_URL,
    },
    // Robots directive
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

// ฟังก์ชันดึงข้อมูลบทความจาก API
async function getHomepageData() {
  try {
    // ดึงบทความเด่น (featured)
    const featuredRes = await api.get('/public/articles/featured?limit=3');
    const featured = featuredRes.data.data || [];

    // ดึงบทความล่าสุด
    const latestRes = await api.get('/public/articles?limit=6&page=1');
    const latest = latestRes.data.data || [];

    // ดึงบทความยอดนิยม
    const popularRes = await api.get('/public/articles/popular?limit=5');
    const popular = popularRes.data.data || [];

    return { featured, latest, popular };
  } catch {
    // ถ้า API ยังไม่พร้อม ให้ return ค่าเปล่า
    return { featured: [], latest: [], popular: [] };
  }
}

/**
 * หน้าแรก (Homepage) ของ TechNews
 * แสดงบทความเด่น, บทความล่าสุด, และบทความยอดนิยม
 */
export default async function HomePage() {
  const { featured, latest, popular } = await getHomepageData();

  // บทความเด่นตัวแรก (Hero)
  const heroArticle = featured[0];
  // บทความเด่นที่เหลือ
  const subFeatured = featured.slice(1, 3);

  return (
    <div className="space-y-12">
      {/* JSON-LD Structured Data - WebSite */}
      <JsonLd
        data={createWebSiteSchema({
          name: SITE_NAME,
          url: SITE_URL,
          description: SITE_DESCRIPTION,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${SITE_URL}/search?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        })}
      />

      {/* Hero Section - บทความเด่น */}
      {heroArticle && (
        <section className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* รูปภาพ Hero - ใช้ priority loading เพราะเป็น above-the-fold */}
            <Link href={`/news/${heroArticle.slug}`} className="relative aspect-video rounded-xl overflow-hidden shadow-lg group">
              <OptimizedImage
                src={heroArticle.imageUrl || '/images/placeholder-article.jpg'}
                alt={heroArticle.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                priority={true}
                lazy={false}
                sizes={IMAGE_SIZES.HERO}
              />
              {heroArticle.category && (
                <span className="absolute top-4 left-4 px-3 py-1 bg-primary-600 text-white text-sm font-medium rounded-full">
                  {heroArticle.category.name}
                </span>
              )}
            </Link>

            {/* ข้อมูลบทความ Hero */}
            <div className="space-y-4">
              {heroArticle.category && (
                <Link
                  href={`/category/${heroArticle.category.slug}`}
                  className="text-primary-600 font-medium hover:text-primary-700"
                >
                  {heroArticle.category.name}
                </Link>
              )}
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                <Link href={`/news/${heroArticle.slug}`} className="hover:text-primary-600 transition-colors">
                  {heroArticle.title}
                </Link>
              </h1>
              <p className="text-lg text-gray-600 line-clamp-3">
                {heroArticle.excerpt}
              </p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <time dateTime={heroArticle.publishedAt || heroArticle.createdAt}>
                  {formatDateShort(heroArticle.publishedAt || heroArticle.createdAt)}
                </time>
                <span>•</span>
                <span>{heroArticle.views.toLocaleString('th-TH')} อ่าน</span>
              </div>
              <Link
                href={`/news/${heroArticle.slug}`}
                className="inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                อ่านบทความ
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* บทความเด่นรอง (Sub Featured) */}
      {subFeatured.length > 0 && (
        <section className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subFeatured.map((article: ArticleData) => (
              <article key={article.id} className="flex gap-4 group">
                {/* Sub Featured images - ใช้ lazy loading */}
                <Link href={`/news/${article.slug}`} className="relative w-40 h-28 flex-shrink-0 rounded-lg overflow-hidden">
                  <OptimizedImage
                    src={article.imageUrl || '/images/placeholder-article.jpg'}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                    sizes={IMAGE_SIZES.THUMBNAIL}
                    lazy={true}
                    useBlurPlaceholder={true}
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  {article.category && (
                    <Link href={`/category/${article.category.slug}`} className="text-xs text-primary-600 font-medium">
                      {article.category.name}
                    </Link>
                  )}
                  <h3 className="font-semibold text-gray-900 line-clamp-2 mt-1">
                    <Link href={`/news/${article.slug}`} className="hover:text-primary-600 transition-colors">
                      {article.title}
                    </Link>
                  </h3>
                  <time className="text-xs text-gray-500 mt-2 block" dateTime={article.publishedAt || article.createdAt}>
                    {formatDateShort(article.publishedAt || article.createdAt)}
                  </time>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Main Content Grid */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* คอลัมน์หลัก - บทความล่าสุด */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">บทความล่าสุด</h2>
              <Link href="/news" className="text-primary-600 hover:text-primary-700 font-medium flex items-center">
                ดูทั้งหมด
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <ArticleGrid articles={latest} columns={2} variant="default" />
          </div>

          {/* Sidebar - บทความยอดนิยม */}
          <aside className="lg:col-span-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">ยอดนิยม</h2>
            <div className="space-y-4">
              {popular.map((article: ArticleData, index: number) => (
                <article key={article.id} className="flex gap-4 group">
                  <span className="text-2xl font-bold text-primary-600 w-8 flex-shrink-0">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 line-clamp-2">
                      <Link href={`/news/${article.slug}`} className="hover:text-primary-600 transition-colors">
                        {article.title}
                      </Link>
                    </h3>
                    <span className="text-sm text-gray-500">
                      {article.views.toLocaleString('th-TH')} อ่าน
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="container mx-auto px-4">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 md:p-12 text-center text-white">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            ติดตามข่าวสารเทคโนโลยี
          </h2>
          <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
            รับข่าวสารและบทความเทคโนโลยีล่าสุดผ่านอีเมลของคุณ
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center px-6 py-3 bg-white text-primary-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            เข้าสู่ระบบ Admin
          </Link>
        </div>
      </section>
    </div>
  );
}
