'use client';

/**
 * ArticleForm Component
 * ฟอร์มสำหรับสร้างและแก้ไขบทความ
 * มี fields: Title, Slug, Excerpt, Category, Tags, Image URL, YouTube URL, Rich Text Content
 */

import React, { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
// ใช้ DynamicRichTextEditor แทน RichTextEditor เพื่อลด initial bundle size
import DynamicRichTextEditor from './DynamicRichTextEditor';
import type { Category, Tag } from '@/types';

/**
 * ข้อมูลฟอร์มบทความ
 */
export interface ArticleFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  videoUrl: string;
  categoryId: string;
  tagIds: string[];
}

/**
 * Props สำหรับ ArticleForm
 */
export interface ArticleFormProps {
  /** ข้อมูลเริ่มต้น (สำหรับ edit mode) */
  initialData?: Partial<ArticleFormData>;
  /** รายการหมวดหมู่ */
  categories: Category[];
  /** รายการแท็ก */
  tags: Tag[];
  /** Callback เมื่อ submit ฟอร์ม */
  onSubmit: (_data: ArticleFormData) => Promise<void>;
  /** Callback เมื่อยกเลิก */
  onCancel: () => void;
  /** โหมดแก้ไข */
  isEditMode?: boolean;
  /** กำลังบันทึก */
  isSubmitting?: boolean;
  /** CSS classes เพิ่มเติม */
  className?: string;
}

/**
 * แปลง title เป็น slug
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // ลบอักขระพิเศษ
    .replace(/\s+/g, '-') // แปลง space เป็น hyphen
    .replace(/-+/g, '-') // ลบ hyphen ซ้ำ
    .replace(/^-|-$/g, ''); // ลบ hyphen ที่ขอบ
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
 * ArticleForm Component
 */
export default function ArticleForm({
  initialData,
  categories,
  tags,
  onSubmit,
  onCancel,
  isEditMode = false,
  isSubmitting = false,
  className,
}: ArticleFormProps) {
  // State สำหรับข้อมูลฟอร์ม
  const [formData, setFormData] = useState<ArticleFormData>({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    excerpt: initialData?.excerpt || '',
    content: initialData?.content || '',
    imageUrl: initialData?.imageUrl || '',
    videoUrl: initialData?.videoUrl || '',
    categoryId: initialData?.categoryId || '',
    tagIds: initialData?.tagIds || [],
  });

  // State สำหรับการสร้าง slug อัตโนมัติ
  const [autoGenerateSlug, setAutoGenerateSlug] = useState(!isEditMode);

  // State สำหรับ errors
  const [errors, setErrors] = useState<Partial<Record<keyof ArticleFormData, string>>>({});

  // State สำหรับ preview
  const [showPreview, setShowPreview] = useState(false);

  // YouTube preview
  const youtubeId = useMemo(() => {
    if (formData.videoUrl && isYouTubeUrl(formData.videoUrl)) {
      return extractYouTubeId(formData.videoUrl);
    }
    return null;
  }, [formData.videoUrl]);

  /**
   * อัพเดท field ในฟอร์ม
   */
  const updateField = (field: keyof ArticleFormData, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // ลบ error เมื่อมีการแก้ไข
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  /**
   * จัดการการเปลี่ยน title - สร้าง slug อัตโนมัติ
   */
  useEffect(() => {
    if (autoGenerateSlug && formData.title) {
      const slug = generateSlug(formData.title);
      setFormData(prev => ({ ...prev, slug }));
    }
  }, [formData.title, autoGenerateSlug]);

  /**
   * ตรวจสอบความถูกต้องของฟอร์ม
   */
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ArticleFormData, string>> = {};

    // Title
    if (!formData.title.trim()) {
      newErrors.title = 'กรุณากรอกหัวข้อบทความ';
    } else if (formData.title.length > 200) {
      newErrors.title = 'หัวข้อต้องไม่เกิน 200 ตัวอักษร';
    }

    // Slug
    if (!formData.slug.trim()) {
      newErrors.slug = 'กรุณากรอก slug';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug ต้องเป็น lowercase, ตัวเลข และ hyphen เท่านั้น';
    }

    // Excerpt
    if (!formData.excerpt.trim()) {
      newErrors.excerpt = 'กรุณากรอกบทคัดย่อ';
    } else if (formData.excerpt.length > 500) {
      newErrors.excerpt = 'บทคัดย่อต้องไม่เกิน 500 ตัวอักษร';
    }

    // Content
    if (!formData.content.trim() || formData.content === '<p></p>') {
      newErrors.content = 'กรุณากรอกเนื้อหาบทความ';
    }

    // Category
    if (!formData.categoryId) {
      newErrors.categoryId = 'กรุณาเลือกหมวดหมู่';
    }

    // Image URL (ถ้ามี)
    if (formData.imageUrl && !isValidUrl(formData.imageUrl)) {
      newErrors.imageUrl = 'URL รูปภาพไม่ถูกต้อง';
    }

    // Video URL (ถ้ามี)
    if (formData.videoUrl && !isYouTubeUrl(formData.videoUrl)) {
      newErrors.videoUrl = 'ต้องเป็น YouTube URL เท่านั้น';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * ตรวจสอบว่าเป็น URL ที่ถูกต้อง
   */
  function isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * จัดการ submit ฟอร์ม
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    await onSubmit(formData);
  };

  /**
   * Toggle tag selection
   */
  const toggleTag = (tagId: string) => {
    setFormData(prev => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter(id => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Fields */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
          <Input
            label="หัวข้อบทความ"
            placeholder="กรอกหัวข้อบทความ..."
            value={formData.title}
            onChange={(e) => updateField('title', e.target.value)}
            error={errors.title}
            required
          />

          {/* Slug */}
          <div>
            <Input
              label="Slug (URL)"
              placeholder="slug-url"
              value={formData.slug}
              onChange={(e) => {
                updateField('slug', e.target.value);
                setAutoGenerateSlug(false);
              }}
              error={errors.slug}
              helperText="ใช้สำหรับ URL ของบทความ (เช่น /news/slug-url)"
              required
            />
            {autoGenerateSlug && (
              <p className="text-xs text-gray-500 mt-1">
                Slug ถูกสร้างอัตโนมัติจากหัวข้อ
              </p>
            )}
            {!autoGenerateSlug && (
              <button
                type="button"
                onClick={() => setAutoGenerateSlug(true)}
                className="text-xs text-primary-600 hover:text-primary-700 mt-1"
              >
                สร้าง slug อัตโนมัติจากหัวข้อ
              </button>
            )}
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              บทคัดย่อ <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => updateField('excerpt', e.target.value)}
              placeholder="เขียนบทคัดย่อสั้นๆ สำหรับบทความ..."
              rows={3}
              className={cn(
                'w-full px-3 py-2 border rounded-lg shadow-sm',
                'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                errors.excerpt ? 'border-red-500' : 'border-gray-300'
              )}
            />
            <div className="flex justify-between mt-1">
              {errors.excerpt && (
                <p className="text-sm text-red-600">{errors.excerpt}</p>
              )}
              <p className="text-xs text-gray-500 ml-auto">
                {formData.excerpt.length}/500
              </p>
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              เนื้อหาบทความ <span className="text-red-500">*</span>
            </label>
            <DynamicRichTextEditor
              content={formData.content}
              onChange={(html: string) => updateField('content', html)}
              placeholder="เขียนเนื้อหาบทความของคุณ..."
            />
            {errors.content && (
              <p className="text-sm text-red-600 mt-1">{errors.content}</p>
            )}
          </div>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Category */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              หมวดหมู่ <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.categoryId}
              onChange={(e) => updateField('categoryId', e.target.value)}
              className={cn(
                'w-full px-3 py-2 border rounded-lg',
                'focus:outline-none focus:ring-2 focus:ring-primary-500',
                errors.categoryId ? 'border-red-500' : 'border-gray-300'
              )}
            >
              <option value="">เลือกหมวดหมู่</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-sm text-red-600 mt-1">{errors.categoryId}</p>
            )}
          </div>

          {/* Tags */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              แท็ก
            </label>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={cn(
                    'px-3 py-1 text-sm rounded-full border transition-colors',
                    formData.tagIds.includes(tag.id)
                      ? 'bg-primary-100 border-primary-500 text-primary-700'
                      : 'bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100'
                  )}
                >
                  {tag.name}
                </button>
              ))}
            </div>
            {tags.length === 0 && (
              <p className="text-sm text-gray-500">ยังไม่มีแท็ก</p>
            )}
          </div>

          {/* Featured Image */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              รูปภาพหลัก
            </label>
            <Input
              placeholder="https://example.com/image.jpg"
              value={formData.imageUrl}
              onChange={(e) => updateField('imageUrl', e.target.value)}
              error={errors.imageUrl}
            />
            {/* Image Preview */}
            {formData.imageUrl && isValidUrl(formData.imageUrl) && (
              <div className="mt-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.png';
                  }}
                />
              </div>
            )}
          </div>

          {/* YouTube Video */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              วิดีโอ YouTube
            </label>
            <Input
              placeholder="https://www.youtube.com/watch?v=..."
              value={formData.videoUrl}
              onChange={(e) => updateField('videoUrl', e.target.value)}
              error={errors.videoUrl}
              helperText="ใส่ URL ของวิดีโอ YouTube"
            />
            {/* YouTube Preview */}
            {youtubeId && (
              <div className="mt-3 aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}`}
                  title="YouTube video preview"
                  className="w-full h-full rounded-lg"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>

          {/* Preview Toggle */}
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? 'ซ่อนตัวอย่าง' : 'ดูตัวอย่าง'}
          </Button>
        </div>
      </div>

      {/* Preview Section */}
      {showPreview && (
        <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">ตัวอย่างบทความ</h3>
          <div className="bg-white rounded-lg p-6">
            {/* Preview Title */}
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {formData.title || 'หัวข้อบทความ'}
            </h1>
            
            {/* Preview Excerpt */}
            <p className="text-gray-600 mb-4">
              {formData.excerpt || 'บทคัดย่อบทความ...'}
            </p>

            {/* Preview Image */}
            {formData.imageUrl && isValidUrl(formData.imageUrl) && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={formData.imageUrl}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg mb-4"
              />
            )}

            {/* Preview Content */}
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: formData.content || '<p>เนื้อหาบทความ...</p>' }}
            />

            {/* Preview Video */}
            {youtubeId && (
              <div className="mt-6 aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}`}
                  title="YouTube video"
                  className="w-full h-full rounded-lg"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          ยกเลิก
        </Button>
        <Button
          type="submit"
          isLoading={isSubmitting}
        >
          {isEditMode ? 'บันทึกการแก้ไข' : 'สร้างบทความ'}
        </Button>
      </div>
    </form>
  );
}
