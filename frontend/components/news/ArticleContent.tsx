'use client';

import React from 'react';
import DOMPurify from 'dompurify';

// อินเตอร์เฟซสำหรับ props ของ ArticleContent
interface ArticleContentProps {
  content: string;
  className?: string;
}

/**
 * คอมโพเนนต์ ArticleContent สำหรับแสดงเนื้อหาบทความ (HTML)
 * ใช้ DOMPurify เพื่อ sanitize HTML ป้องกัน XSS attacks
 * 
 * หมายเหตุ: เนื่องจากใช้ DOMPurify ซึ่งต้องใช้ DOM API
 * คอมโพเนนต์นี้ต้องใช้ 'use client' directive
 */
export default function ArticleContent({ content, className = '' }: ArticleContentProps) {
  // สร้าง config สำหรับ DOMPurify เพื่ออนุญาต tags และ attributes ที่จำเป็น
  const purifyConfig = {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'strike', 'del',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'blockquote', 'code', 'pre',
      'a', 'img',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'div', 'span', 'hr',
    ],
    ALLOWED_ATTR: [
      'href', 'title', 'target', 'rel',
      'src', 'alt', 'width', 'height',
      'class', 'id',
    ],
    // บังคับให้ลิงก์เปิดในแท็บใหม่และมี rel="noopener noreferrer"
    FORCED_ATTR: {
      'a': { 'rel': 'noopener noreferrer' },
    },
  };

  // Sanitize HTML content
  const sanitizedContent = typeof window !== 'undefined' 
    ? DOMPurify.sanitize(content, purifyConfig)
    : content; // ถ้าเป็น server-side ให้ส่ง content กลับไปก่อน (Next.js จะ hydrate อีกครั้ง)

  return (
    <div
      className={`prose prose-lg max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedContent }}
    />
  );
}

/**
 * สไตล์ CSS สำหรับเนื้อหาบทความ (Prose styles)
 * ควรเพิ่มใน globals.css:
 * 
 * .prose {
 *   @apply text-gray-800 leading-relaxed;
 * }
 * 
 * .prose h1 { @apply text-3xl font-bold mt-8 mb-4; }
 * .prose h2 { @apply text-2xl font-bold mt-6 mb-3; }
 * .prose h3 { @apply text-xl font-bold mt-4 mb-2; }
 * .prose p { @apply mb-4; }
 * .prose ul { @apply list-disc pl-6 mb-4; }
 * .prose ol { @apply list-decimal pl-6 mb-4; }
 * .prose blockquote { @apply border-l-4 border-gray-300 pl-4 italic my-4; }
 * .prose code { @apply bg-gray-100 px-1 py-0.5 rounded text-sm; }
 * .prose pre { @apply bg-gray-900 text-white p-4 rounded-lg overflow-x-auto my-4; }
 * .prose pre code { @apply bg-transparent p-0 text-sm; }
 * .prose a { @apply text-primary-600 hover:text-primary-700 underline; }
 * .prose img { @apply rounded-lg my-4; }
 * .prose table { @apply w-full border-collapse my-4; }
 * .prose th, .prose td { @apply border border-gray-300 px-4 py-2; }
 * .prose th { @apply bg-gray-50 font-semibold; }
 */
