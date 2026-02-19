'use client';

/**
 * DynamicRichTextEditor Component
 * Wrapper สำหรับ RichTextEditor ที่ใช้ dynamic import
 * ช่วยลด initial bundle size โดยโหลด Tiptap libraries เมื่อจำเป็นเท่านั้น
 */

import dynamic from 'next/dynamic';
import React from 'react';
import type { RichTextEditorProps } from './RichTextEditor';

// Loading placeholder component
function EditorLoadingPlaceholder() {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      {/* Toolbar skeleton */}
      <div className="flex items-center gap-1 p-2 border-b border-gray-200 bg-gray-50">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="w-8 h-8 bg-gray-200 rounded animate-pulse"
          />
        ))}
      </div>
      {/* Content skeleton */}
      <div className="min-h-[300px] p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
        <div className="h-4 bg-gray-200 rounded animate-pulse w-full" />
        <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6" />
        <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3" />
      </div>
    </div>
  );
}

// Dynamic import ของ RichTextEditor
// - ssr: false เพื่อไม่ให้ render บน server (Tiptap ต้องการ browser APIs)
// - loading: แสดง placeholder ขณะโหลด
const DynamicRichTextEditor = dynamic<RichTextEditorProps>(
  () => import('./RichTextEditor').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <EditorLoadingPlaceholder />,
  }
);

/**
 * Props สำหรับ DynamicRichTextEditor
 * เหมือนกับ RichTextEditorProps ทั้งหมด
 */
export interface DynamicRichTextEditorProps extends RichTextEditorProps {}

/**
 * DynamicRichTextEditor Component
 * ใช้แทน RichTextEditor เพื่อ optimize bundle size
 * 
 * ตัวอย่างการใช้งาน:
 * ```tsx
 * <DynamicRichTextEditor
 *   content={content}
 *   onChange={(html) => setContent(html)}
 *   placeholder="เขียนเนื้อหาบทความ..."
 * />
 * ```
 */
export default function DynamicRichTextEditorWrapper(props: DynamicRichTextEditorProps) {
  return <DynamicRichTextEditor {...props} />;
}
