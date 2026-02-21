/**
 * JsonLd Component - สำหรับแสดง Structured Data (JSON-LD) บนหน้าเว็บ
 * รองรับ NewsArticle, WebSite, BreadcrumbList schema types
 * ช่วยให้ Search Engine เข้าใจเนื้อหาได้ดีขึ้น
 */

import React from 'react';

// ============================================
// Type Definitions สำหรับ JSON-LD Schemas
// ============================================

/** ข้อมูลผู้เขียนบทความ */
interface PersonSchema {
  '@type': 'Person';
  name: string;
  url?: string;
}

/** ข้อมูลองค์กร */
interface OrganizationSchema {
  '@type': 'Organization' | 'NewsMediaOrganization';
  name: string;
  url: string;
  logo?: {
    '@type': 'ImageObject';
    url: string;
    width?: number;
    height?: number;
  };
  sameAs?: string[];
}

/** ข้อมูลรูปภาพ */
interface ImageObjectSchema {
  '@type': 'ImageObject';
  url: string;
  width?: number;
  height?: number;
  caption?: string;
}

/** NewsArticle Schema - สำหรับบทความข่าว */
export interface NewsArticleData {
  headline: string;
  description: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  author: {
    name: string;
    url?: string;
  };
  publisher: {
    name: string;
    url: string;
    logo?: string;
  };
  url: string;
  mainEntityOfPage?: string;
  articleSection?: string;
  keywords?: string[];
}

/** WebSite Schema - สำหรับเว็บไซต์ */
export interface WebSiteData {
  name: string;
  url: string;
  description?: string;
  potentialAction?: {
    '@type': 'SearchAction';
    target: string;
    'query-input': string;
  };
}

/** BreadcrumbList Schema - สำหรับ navigation */
export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface BreadcrumbListData {
  items: BreadcrumbItem[];
}

/** Course Schema - สำหรับคอร์สเรียนออนไลน์ */
export interface CourseData {
  name: string;
  description: string;
  image?: string;
  provider: {
    name: string;
    url: string;
  };
  offers?: {
    price: string;
    priceCurrency: string;
    availability: string;
  };
  instructor?: {
    name: string;
    description?: string;
    image?: string;
  };
  totalDuration?: string;
  educationalLevel?: string;
  url: string;
}

// ============================================
// Helper Functions สำหรับสร้าง JSON-LD Objects
// ============================================

/**
 * สร้าง NewsArticle JSON-LD object
 * ใช้สำหรับบทความข่าวและบทความเทคโนโลยี
 */
export function createNewsArticleSchema(data: NewsArticleData) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: data.headline,
    description: data.description,
    datePublished: data.datePublished,
    author: {
      '@type': 'Person',
      name: data.author.name,
      ...(data.author.url && { url: data.author.url }),
    } as PersonSchema,
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: data.publisher.name,
      url: data.publisher.url,
      ...(data.publisher.logo && {
        logo: {
          '@type': 'ImageObject',
          url: data.publisher.logo,
          width: 1200,
          height: 630,
        },
      }),
    } as OrganizationSchema,
    url: data.url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': data.mainEntityOfPage || data.url,
    },
  };

  // เพิ่มรูปภาพถ้ามี
  if (data.image) {
    schema.image = {
      '@type': 'ImageObject',
      url: data.image,
      width: 1200,
      height: 630,
      caption: data.headline,
    } as ImageObjectSchema;
  }

  // เพิ่มวันที่แก้ไขถ้ามี
  if (data.dateModified) {
    schema.dateModified = data.dateModified;
  }

  // เพิ่มหมวดหมู่ถ้ามี
  if (data.articleSection) {
    schema.articleSection = data.articleSection;
  }

  // เพิ่ม keywords ถ้ามี
  if (data.keywords && data.keywords.length > 0) {
    schema.keywords = data.keywords.join(', ');
  }

  return schema;
}

/**
 * สร้าง WebSite JSON-LD object
 * ใช้สำหรับหน้าแรกของเว็บไซต์
 */
export function createWebSiteSchema(data: WebSiteData) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: data.name,
    url: data.url,
  };

  // เพิ่ม description ถ้ามี
  if (data.description) {
    schema.description = data.description;
  }

  // เพิ่ม SearchAction สำหรับ Site Links Search Box
  if (data.potentialAction) {
    schema.potentialAction = data.potentialAction;
  }

  return schema;
}

/**
 * สร้าง BreadcrumbList JSON-LD object
 * ใช้สำหรับแสดง navigation path
 */
export function createBreadcrumbListSchema(data: BreadcrumbListData) {
  const itemListElement = data.items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  };
}

/**
 * สร้าง Course JSON-LD object
 * ใช้สำหรับคอร์สเรียนออนไลน์ตาม schema.org/Course
 */
export function createCourseSchema(data: CourseData) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: data.name,
    description: data.description,
    provider: {
      '@type': 'Organization',
      name: data.provider.name,
      url: data.provider.url,
    },
    url: data.url,
  };

  // เพิ่มรูปภาพถ้ามี
  if (data.image) {
    schema.image = data.image;
  }

  // เพิ่มข้อมูลราคาและข้อเสนอ
  if (data.offers) {
    schema.offers = {
      '@type': 'Offer',
      price: data.offers.price,
      priceCurrency: data.offers.priceCurrency,
      availability: data.offers.availability,
    };
  }

  // เพิ่มข้อมูลผู้สอน
  if (data.instructor) {
    schema.instructor = {
      '@type': 'Person',
      name: data.instructor.name,
      ...(data.instructor.description && { description: data.instructor.description }),
      ...(data.instructor.image && { image: data.instructor.image }),
    };
  }

  // เพิ่มระยะเวลารวม
  if (data.totalDuration) {
    schema.timeRequired = data.totalDuration;
  }

  // เพิ่มระดับการศึกษา
  if (data.educationalLevel) {
    schema.educationalLevel = data.educationalLevel;
  }

  return schema;
}

// ============================================
// JsonLd Component
// ============================================

interface JsonLdProps {
  /** JSON-LD data object */
  data: Record<string, unknown>;
}

/**
 * JsonLd Component - แสดง JSON-LD script tag
 * ใช้สำหรับฝัง Structured Data ลงในหน้าเว็บ
 * 
 * @example
 * ```tsx
 * <JsonLd data={createNewsArticleSchema({
 *   headline: 'บทความตัวอย่าง',
 *   description: 'รายละเอียดบทความ',
 *   datePublished: '2024-01-01T00:00:00+07:00',
 *   author: { name: 'Admin' },
 *   publisher: { name: 'TechNews', url: 'https://example.com' },
 *   url: 'https://example.com/news/example',
 * })} />
 * ```
 */
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data),
      }}
    />
  );
}
