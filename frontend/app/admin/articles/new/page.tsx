'use client';

/**
 * Create Article Page
 * หน้าสร้างบทความใหม่สำหรับ Admin Panel
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { API_ENDPOINTS, ROUTES } from '@/lib/constants';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ArticleForm, { ArticleFormData } from '@/components/admin/ArticleForm';
import type { Category, Tag, ApiResponse } from '@/types';

/**
 * Create Article Page Component
 */
export default function CreateArticlePage() {
  const router = useRouter();

  // State สำหรับ categories และ tags
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * โหลดข้อมูล categories และ tags
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // โหลด categories และ tags พร้อมกัน
        const [categoriesRes, tagsRes] = await Promise.all([
          api.get<ApiResponse<Category[]>>(API_ENDPOINTS.ADMIN.CATEGORIES),
          api.get<ApiResponse<Tag[]>>(API_ENDPOINTS.ADMIN.TAGS),
        ]);

        if (categoriesRes.data.success) {
          setCategories(categoriesRes.data.data);
        }

        if (tagsRes.data.success) {
          setTags(tagsRes.data.data);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('ไม่สามารถโหลดข้อมูลได้');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  /**
   * จัดการการ submit ฟอร์ม
   */
  const handleSubmit = async (data: ArticleFormData) => {
    try {
      setIsSubmitting(true);
      setError(null);

      // ส่งข้อมูลไป API
      const response = await api.post<ApiResponse<{ article: { id: string } }>>(
        API_ENDPOINTS.ADMIN.ARTICLES,
        {
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          content: data.content,
          imageUrl: data.imageUrl || undefined,
          videoUrl: data.videoUrl || undefined,
          categoryId: data.categoryId,
          tagIds: data.tagIds,
        }
      );

      if (response.data.success) {
        // Redirect ไปหน้า articles list
        router.push(ROUTES.ADMIN.ARTICLES);
      }
    } catch (err) {
      console.error('Error creating article:', err);
      setError('เกิดข้อผิดพลาดในการสร้างบทความ');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * จัดการการยกเลิก
   */
  const handleCancel = () => {
    router.push(ROUTES.ADMIN.ARTICLES);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" disabled>
            ← กลับ
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">สร้างบทความใหม่</h1>
        </div>
        <div className="space-y-4">
          <div className="h-12 skeleton rounded-lg" />
          <div className="h-12 skeleton rounded-lg" />
          <div className="h-32 skeleton rounded-lg" />
        </div>
      </div>
    );
  }

  // Error state (ไม่มี categories)
  if (categories.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleCancel}>
            ← กลับ
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">สร้างบทความใหม่</h1>
        </div>
        <Card variant="bordered">
          <CardContent className="p-6">
            <div className="text-center">
              <svg
                className="w-16 h-16 mx-auto text-yellow-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-1.964-1.333-2.732 0L3.082 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h2 className="mt-4 text-lg font-semibold text-gray-900">
                ยังไม่มีหมวดหมู่
              </h2>
              <p className="mt-2 text-gray-600">
                กรุณาสร้างหมวดหมู่อย่างน้อย 1 หมวดหมู่ก่อนสร้างบทความ
              </p>
              <Button
                className="mt-4"
                onClick={() => router.push(ROUTES.ADMIN.CATEGORIES)}
              >
                ไปหน้าจัดการหมวดหมู่
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleCancel}>
          ← กลับ
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">สร้างบทความใหม่</h1>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Article Form */}
      <Card variant="bordered">
        <CardContent className="p-6">
          <ArticleForm
            categories={categories}
            tags={tags}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isEditMode={false}
            isSubmitting={isSubmitting}
          />
        </CardContent>
      </Card>
    </div>
  );
}
