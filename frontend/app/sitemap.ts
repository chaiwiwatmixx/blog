/**
 * Sitemap Generator - สร้าง sitemap.xml อัตโนมัติสำหรับ SEO
 * Next.js จะเรียกฟังก์ชันนี้เมื่อมี request ไปที่ /sitemap.xml
 */

import { MetadataRoute } from 'next';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/constants';

// อินเตอร์เฟซสำหรับข้อมูลบทความ
interface ArticleSitemap {
  slug: string;
  updatedAt: string;
}

// อินเตอร์เฟซสำหรับข้อมูลหมวดหมู่
interface CategorySitemap {
  slug: string;
  updatedAt: string;
}

// อินเตอร์เฟซสำหรับข้อมูลแท็ก
interface TagSitemap {
  slug: string;
  updatedAt: string;
}

// อินเตอร์เฟซสำหรับข้อมูลคอร์ส
interface CourseSitemap {
  slug: string;
  updatedAt: string;
}

/**
 * ดึงบทความที่เผยแพร่แล้วสำหรับ sitemap
 */
async function getPublishedArticles(): Promise<ArticleSitemap[]> {
  try {
    const response = await api.get('/public/articles?limit=1000');
    return (response.data.data || []).map((article: ArticleSitemap) => ({
      slug: article.slug,
      updatedAt: article.updatedAt,
    }));
  } catch {
    return [];
  }
}

/**
 * ดึงหมวดหมู่สำหรับ sitemap
 */
async function getCategories(): Promise<CategorySitemap[]> {
  try {
    const response = await api.get('/public/categories');
    return (response.data.data || []).map((category: CategorySitemap) => ({
      slug: category.slug,
      updatedAt: category.updatedAt,
    }));
  } catch {
    return [];
  }
}

/**
 * ดึงแท็กสำหรับ sitemap
 */
async function getTags(): Promise<TagSitemap[]> {
  try {
    const response = await api.get('/public/tags');
    return (response.data.data || []).map((tag: TagSitemap) => ({
      slug: tag.slug,
      updatedAt: tag.updatedAt,
    }));
  } catch {
    return [];
  }
}

/**
 * ดึงคอร์สที่เผยแพร่แล้วสำหรับ sitemap
 */
async function getPublishedCourses(): Promise<CourseSitemap[]> {
  try {
    const response = await api.get('/public/courses?limit=1000');
    return (response.data.data || []).map((course: CourseSitemap) => ({
      slug: course.slug,
      updatedAt: course.updatedAt,
    }));
  } catch {
    return [];
  }
}

/**
 * สร้าง sitemap entries
 * Next.js จะเรียกฟังก์ชันนี้โดยอัตโนมัติ
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ดึงข้อมูลทั้งหมดพร้อมกัน
  const [articles, categories, tags, courses] = await Promise.all([
    getPublishedArticles(),
    getCategories(),
    getTags(),
    getPublishedCourses(),
  ]);

  // วันที่ปัจจุบันสำหรับ static pages
  const now = new Date();

  // Static pages - หน้าที่ไม่เปลี่ยนแปลงบ่อย
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/news`,
      lastModified: now,
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/search`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/courses`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  // Article pages - หน้าบทความ
  const articlePages: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/news/${article.slug}`,
    lastModified: new Date(article.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // Category pages - หน้าหมวดหมู่
  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${SITE_URL}/category/${category.slug}`,
    lastModified: new Date(category.updatedAt),
    changeFrequency: 'daily' as const,
    priority: 0.6,
  }));

  // Tag pages - หน้าแท็ก
  const tagPages: MetadataRoute.Sitemap = tags.map((tag) => ({
    url: `${SITE_URL}/tag/${tag.slug}`,
    lastModified: new Date(tag.updatedAt),
    changeFrequency: 'daily' as const,
    priority: 0.5,
  }));

  // Course pages - หน้าคอร์สเรียน
  const coursePages: MetadataRoute.Sitemap = courses.map((course) => ({
    url: `${SITE_URL}/courses/${course.slug}`,
    lastModified: new Date(course.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  // รวมทุกหน้าเข้าด้วยกัน
  return [...staticPages, ...articlePages, ...categoryPages, ...tagPages, ...coursePages];
}
