/**
 * Robots.txt Generator - สร้าง robots.txt อัตโนมัติ
 * Next.js จะเรียกฟังก์ชันนี้เมื่อมี request ไปที่ /robots.txt
 * 
 * จะ block /admin/* paths เพื่อป้องกัน search engine index หน้า admin
 */

import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';

/**
 * สร้าง robots.txt rules
 * Next.js จะเรียกฟังก์ชันนี้โดยอัตโนมัติ
 */
export default function robots(): MetadataRoute.Robots {
  return {
    // กฎสำหรับทุก crawler
    rules: [
      {
        userAgent: '*',
        // อนุญาตให้ crawl ทุกหน้า
        allow: '/',
        // ห้าม crawl หน้า admin และ API routes
        disallow: [
          '/admin/',
          '/admin/courses',
          '/admin/instructors',
          '/api/',
        ],
      },
      // กฎเฉพาะสำหรับ Googlebot
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/admin/', '/admin/courses', '/admin/instructors', '/api/'],
      },
    ],
    // ตำแหน่ง sitemap
    sitemap: `${SITE_URL}/sitemap.xml`,
    // host ของเว็บไซต์
    host: SITE_URL,
  };
}
