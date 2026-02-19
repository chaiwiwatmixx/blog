import React from 'react';
import Link from 'next/link';
import OptimizedImage from '@/components/ui/OptimizedImage';
import { IMAGE_SIZES } from '@/lib/image-sizes';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { api } from '@/lib/api';
import { Article } from '@/types';
import Breadcrumb, { createArticleBreadcrumb } from '@/components/news/Breadcrumb';
import ArticleContent from '@/components/news/ArticleContent';
import YouTubeEmbed from '@/components/news/YouTubeEmbed';
import RelatedArticles from '@/components/news/RelatedArticles';
import ViewCounter from '@/components/news/ViewCounter';
import JsonLd, {
  createNewsArticleSchema,
  createBreadcrumbListSchema,
} from '@/components/seo/JsonLd';
import { formatDate, formatNumber } from '@/lib/utils';
import { SITE_NAME, SITE_URL } from '@/lib/constants';

// ISR Revalidate - สร้างหน้าใหม่ทุก 60 วินาที
export const revalidate = 60;

// ฟังก์ชันดึงข้อมูลบทความตาม slug
async function getArticle(slug: string): Promise<Article | null> {
  try {
    const response = await api.get(`/public/articles/${slug}`);
    return response.data.data || null;
  } catch {
    return null;
  }
}

// ฟังก์ชันดึงบทความที่เกี่ยวข้อง
async function getRelatedArticles(slug: string): Promise<Article[]> {
  try {
    const response = await api.get(`/public/articles/${slug}/related`);
    return response.data.data || [];
  } catch {
    return [];
  }
}

// Generate metadata แบบ dynamic สำหรับ SEO
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await getArticle(params.slug);

  // ถ้าไม่พบบทความ
  if (!article) {
    return {
      title: `ไม่พบบทความ | ${SITE_NAME}`,
      description: 'บทความที่คุณค้นหาไม่มีอยู่ในระบบ',
    };
  }

  // สร้าง URL เต็มของบทความ
  const articleUrl = `${SITE_URL}/news/${article.slug}`;
  
  // สร้าง keywords จาก tags และ category
  const keywords = [
    article.category?.name,
    ...(article.tags?.map((tag) => tag.name) || []),
    'เทคโนโลยี',
    'ข่าวไอที',
  ].filter(Boolean) as string[];

  return {
    title: article.title,
    description: article.excerpt,
    keywords,
    authors: article.author ? [{ name: article.author.name }] : undefined,
    // Open Graph metadata สำหรับ Facebook, LinkedIn
    openGraph: {
      type: 'article',
      url: articleUrl,
      title: article.title,
      description: article.excerpt,
      siteName: SITE_NAME,
      locale: 'th_TH',
      publishedTime: article.publishedAt || undefined,
      authors: article.author?.name ? [article.author.name] : undefined,
      section: article.category?.name || undefined,
      tags: article.tags?.map((tag) => tag.name) || undefined,
      images: article.imageUrl
        ? [
            {
              url: article.imageUrl,
              width: 1200,
              height: 630,
              alt: article.title,
            },
          ]
        : [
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
      title: article.title,
      description: article.excerpt,
      images: article.imageUrl ? [article.imageUrl] : [`${SITE_URL}/images/og-default.jpg`],
      creator: '@technews',
    },
    // Canonical URL
    alternates: {
      canonical: articleUrl,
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

// Generate static params (ISR)
export async function generateStaticParams() {
  try {
    const response = await api.get('/public/articles?limit=100');
    const articles = response.data.data || [];
    return articles.map((article: Article) => ({
      slug: article.slug,
    }));
  } catch {
    return [];
  }
}

/**
 * หน้ารายละเอียดบทความ (Article Detail Page)
 * แสดงเนื้อหาเต็มรูปแบบพร้อม Breadcrumb, Tags, Related Articles
 */
export default async function ArticleDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const article = await getArticle(params.slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = await getRelatedArticles(params.slug);

  // สร้าง breadcrumb items
  const breadcrumbItems = createArticleBreadcrumb(
    article.title,
    article.category?.name,
    article.category?.slug
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {/* JSON-LD Structured Data - NewsArticle */}
      <JsonLd
        data={createNewsArticleSchema({
          headline: article.title,
          description: article.excerpt,
          image: article.imageUrl || undefined,
          datePublished: article.publishedAt || article.createdAt,
          dateModified: article.updatedAt,
          author: {
            name: article.author?.name || 'TechNews Team',
          },
          publisher: {
            name: SITE_NAME,
            url: SITE_URL,
            logo: `${SITE_URL}/images/logo.png`,
          },
          url: `${SITE_URL}/news/${article.slug}`,
          articleSection: article.category?.name,
          keywords: article.tags?.map((tag) => tag.name),
        })}
      />

      {/* JSON-LD Structured Data - BreadcrumbList */}
      <JsonLd
        data={createBreadcrumbListSchema({
          items: [
            { name: 'หน้าแรก', url: SITE_URL },
            ...(article.category
              ? [{ name: article.category.name, url: `${SITE_URL}/category/${article.category.slug}` }]
              : []),
            { name: article.title, url: `${SITE_URL}/news/${article.slug}` },
          ],
        })}
      />

      {/* View Counter - เพิ่มจำนวนการเข้าชม */}
      <ViewCounter slug={params.slug} />

      {/* Breadcrumb Navigation */}
      <Breadcrumb items={breadcrumbItems} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
        {/* Main Content */}
        <main className="lg:col-span-2">
          <article className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Featured Image - ใช้ priority loading เพราะเป็นภาพหลักของบทความ */}
            {article.imageUrl && (
              <div className="relative aspect-video">
                <OptimizedImage
                  src={article.imageUrl}
                  alt={article.title}
                  fill
                  className="object-cover"
                  priority={true}
                  lazy={false}
                  sizes={IMAGE_SIZES.FEATURED}
                />
              </div>
            )}

            {/* Article Header */}
            <div className="p-6 md:p-8">
              {/* Category & Date */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {article.category && (
                  <Link
                    href={`/category/${article.category.slug}`}
                    className="px-3 py-1 bg-primary-50 text-primary-700 text-sm font-medium rounded-full hover:bg-primary-100 transition-colors"
                  >
                    {article.category.name}
                  </Link>
                )}
                <time
                  dateTime={article.publishedAt || article.createdAt}
                  className="text-sm text-gray-500"
                >
                  {formatDate(article.publishedAt || article.createdAt)}
                </time>
                <span className="text-sm text-gray-500">
                  {formatNumber(article.views)} อ่าน
                </span>
              </div>

              {/* Title */}
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                {article.title}
              </h1>

              {/* Author */}
              {article.author && (
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-700 font-semibold">
                      {article.author.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{article.author.name}</p>
                    <p className="text-sm text-gray-500">ผู้เขียน</p>
                  </div>
                </div>
              )}

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {article.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/tag/${tag.slug}`}
                      className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* YouTube Video (ถ้ามี) */}
              {article.videoUrl && (
                <div className="mb-8">
                  <YouTubeEmbed videoUrl={article.videoUrl} title={article.title} />
                </div>
              )}

              {/* Article Content */}
              <div className="prose prose-lg max-w-none">
                <ArticleContent content={article.content} />
              </div>
            </div>
          </article>
        </main>

        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          {/* Related Articles */}
          <RelatedArticles
            articles={relatedArticles}
            currentArticleSlug={article.slug}
            maxArticles={5}
          />

          {/* Share Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">แชร์บทความ</h3>
            <div className="flex gap-3">
              <button className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                Facebook
              </button>
              <button className="flex-1 py-2 px-4 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors text-sm font-medium">
                Twitter
              </button>
              <button className="flex-1 py-2 px-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium">
                Line
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
