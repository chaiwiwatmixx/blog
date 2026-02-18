'use client';

/**
 * ArticlePreview Component
 * คอมโพเนนต์สำหรับแสดงตัวอย่างบทความ
 * ใช้ในหน้าสร้าง/แก้ไขบทความเพื่อดูตัวอย่างก่อนบันทึก
 */

import React, { useMemo } from 'react';
import DOMPurify from 'dompurify';
import { cn } from '@/lib/utils';
import type { Category, Tag } from '@/types';

/**
 * Props สำหรับ ArticlePreview
 */
export interface ArticlePreviewProps {
  /** หัวข้อบทความ */
  title: string;
  /** Slug */
  slug: string;
  /** บทคัดย่อ */
  excerpt: string;
  /** เนื้อหา HTML */
  content: string;
  /** URL รูปภาพ */
  imageUrl?: string | null;
  /** URL วิดีโอ YouTube */
  videoUrl?: string | null;
  /** หมวดหมู่ */
  category?: Category | null;
  /** แท็ก */
  tags?: Tag[];
  /** ชื่อผู้เขียน */
  authorName?: string;
  /** วันที่สร้าง */
  createdAt?: string;
  /** ยอดเข้าชม */
  views?: number;
  /** สถานะการเผยแพร่ */
  published?: boolean;
  /** CSS classes เพิ่มเติม */
  className?: string;
  /** โหมด compact (แสดงแบบย่อ) */
  compact?: boolean;
}

/**
 * ดึง YouTube video ID จาก URL
 */
function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /youtube\.com\/v\/([^&\s?]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

/**
 * ตรวจสอบว่าเป็น YouTube URL หรือไม่
 */
function isYouTubeUrl(url: string): boolean {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

/**
 * ฟอร์แมตวันที่เป็นภาษาไทย
 */
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * ArticlePreview Component
 * แสดงตัวอย่างบทความในรูปแบบที่คล้ายกับหน้าบทความจริง
 */
export default function ArticlePreview({
  title,
  slug,
  excerpt,
  content,
  imageUrl,
  videoUrl,
  category,
  tags,
  authorName,
  createdAt,
  views,
  published,
  className,
  compact = false,
}: ArticlePreviewProps) {
  // ดึง YouTube ID สำหรับ preview
  const youtubeId = useMemo(() => {
    if (videoUrl && isYouTubeUrl(videoUrl)) {
      return extractYouTubeId(videoUrl);
    }
    return null;
  }, [videoUrl]);

  // Sanitize HTML content เพื่อป้องกัน XSS
  const sanitizedContent = useMemo(() => {
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: [
        'p', 'br', 'strong', 'em', 'u', 's', 'del',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'ul', 'ol', 'li',
        'blockquote', 'pre', 'code',
        'a', 'img',
        'iframe', // สำหรับ YouTube embed
      ],
      ALLOWED_ATTR: [
        'href', 'target', 'rel',
        'src', 'alt', 'class',
        'allowfullscreen', 'allow',
        'title',
      ],
      ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i,
    });
  }, [content]);

  // Compact mode - แสดงแบบย่อ
  if (compact) {
    return (
      <div className={cn('bg-white rounded-lg border border-gray-200 overflow-hidden', className)}>
        {/* Compact Header */}
        <div className="p-4">
          <div className="flex items-start gap-4">
            {/* Thumbnail */}
            {imageUrl && (
              <div className="flex-shrink-0 w-24 h-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={title}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                {title || 'หัวข้อบทความ'}
              </h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {excerpt || 'บทคัดย่อบทความ...'}
              </p>
              <div className="flex items-center gap-2 mt-2">
                {category && (
                  <span className="px-2 py-0.5 text-xs bg-primary-100 text-primary-700 rounded-full">
                    {category.name}
                  </span>
                )}
                {published !== undefined && (
                  <span
                    className={cn(
                      'px-2 py-0.5 text-xs rounded-full',
                      published
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    )}
                  >
                    {published ? 'เผยแพร่' : 'ฉบับร่าง'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Full preview mode
  return (
    <div className={cn('bg-white rounded-lg border border-gray-200 overflow-hidden', className)}>
      {/* Preview Header Badge */}
      <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600">
            📄 ตัวอย่างบทความ
          </span>
          {published !== undefined && (
            <span
              className={cn(
                'px-2 py-0.5 text-xs font-medium rounded-full',
                published
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
              )}
            >
              {published ? 'พร้อมเผยแพร่' : 'ฉบับร่าง'}
            </span>
          )}
        </div>
      </div>

      {/* Article Content */}
      <article className="p-6">
        {/* Category */}
        {category && (
          <div className="mb-4">
            <span className="px-3 py-1 text-sm font-medium bg-primary-100 text-primary-700 rounded-full">
              {category.name}
            </span>
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          {title || 'หัวข้อบทความ'}
        </h1>

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
          {/* Author */}
          {authorName && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>{authorName}</span>
            </div>
          )}

          {/* Date */}
          {createdAt && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{formatDate(createdAt)}</span>
            </div>
          )}

          {/* Views */}
          {views !== undefined && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>{views.toLocaleString()} ครั้ง</span>
            </div>
          )}

          {/* Slug */}
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span className="font-mono text-xs">/{slug || 'slug'}</span>
          </div>
        </div>

        {/* Featured Image */}
        {imageUrl && (
          <div className="mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-auto rounded-lg"
            />
          </div>
        )}

        {/* Excerpt */}
        <p className="text-lg text-gray-600 mb-6 leading-relaxed">
          {excerpt || 'บทคัดย่อบทความ...'}
        </p>

        {/* Article Content */}
        <div
          className="prose prose-sm sm:prose lg:prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: sanitizedContent || '<p>เนื้อหาบทความ...</p>' }}
        />

        {/* YouTube Video */}
        {youtubeId && (
          <div className="mt-8">
            <div className="aspect-video rounded-lg overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${youtubeId}`}
                title="YouTube video"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-3">แท็ก</h3>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
