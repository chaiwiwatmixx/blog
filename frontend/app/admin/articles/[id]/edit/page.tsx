'use client';

/**
 * Edit Article Page
 * หน้าแก้ไขบทความสำหรับ Admin Panel
 */

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { API_ENDPOINTS, ROUTES } from '@/lib/constants';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ArticleForm, { ArticleFormData } from '@/components/admin/ArticleForm';
import type { Article, Category, Tag, ApiResponse } from '@/types';

/**
 * Edit Article Page Component
 */
export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const articleId = params.id as string;

  // State สำหรับข้อมูล
  const [article, setArticle] = useState<Article | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  /**
   * โหลดข้อมูล article, categories และ tags
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // โหลดข้อมูลพร้อมกัน
        const [articleRes, categoriesRes, tagsRes] = await Promise.all([
          api.get<ApiResponse<Article>>(API_ENDPOINTS.ADMIN.ARTICLE_BY_ID(articleId)),
          api.get<ApiResponse<Category[]>>(API_ENDPOINTS.ADMIN.CATEGORIES),
          api.get<ApiResponse<Tag[]>>(API_ENDPOINTS.ADMIN.TAGS),
        ]);

        // ตรวจสอบว่า article มีอยู่หรือไม่
        if (!articleRes.data.success) {
          setNotFound(true);
          return;
        }

        setArticle(articleRes.data.data);

        if (categoriesRes.data.success) {
          setCategories(categoriesRes.data.data);
        }

        if (tagsRes.data.success) {
          setTags(tagsRes.data.data);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        // ถ้าเป็น 404 แสดงว่าไม่พบบทความ
        const apiErr = err as { response?: { status?: number } };
        if (apiErr.response?.status === 404) {
          setNotFound(true);
        } else {
          setError('ไม่สามารถโหลดข้อมูลได้');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (articleId) {
      fetchData();
    }
  }, [articleId]);

  /**
   * จัดการการ submit ฟอร์ม
   */
  const handleSubmit = async (data: ArticleFormData) => {
    try {
      setIsSubmitting(true);
      setError(null);

      // ส่งข้อมูลไป API
      const response = await api.put<ApiResponse<{ article: { id: string } }>>(
        API_ENDPOINTS.ADMIN.ARTICLE_BY_ID(articleId),
        {
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          content: data.content,
          imageUrl: data.imageUrl || null,
          videoUrl: data.videoUrl || null,
          categoryId: data.categoryId,
          tagIds: data.tagIds,
        }
      );

      if (response.data.success) {
        // Redirect ไปหน้า articles list
        router.push(ROUTES.ADMIN.ARTICLES);
      }
    } catch (err) {
      console.error('Error updating article:', err);
      setError('เกิดข้อผิดพลาดในการอัพเดทบทความ');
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
          <h1 className="text-2xl font-bold text-gray-900">แก้ไขบทความ</h1>
        </div>
        <div className="space-y-4">
          <div className="h-12 skeleton rounded-lg" />
          <div className="h-12 skeleton rounded-lg" />
          <div className="h-32 skeleton rounded-lg" />
        </div>
      </div>
    );
  }

  // Not found state
  if (notFound) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleCancel}>
            ← กลับ
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">แก้ไขบทความ</h1>
        </div>
        <Card variant="bordered">
          <CardContent className="p-6">
            <div className="text-center">
              <svg
                className="w-16 h-16 mx-auto text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h2 className="mt-4 text-lg font-semibold text-gray-900">
                ไม่พบบทความ
              </h2>
              <p className="mt-2 text-gray-600">
                บทความที่คุณต้องการแก้ไขไม่มีอยู่ในระบบ
              </p>
              <Button
                className="mt-4"
                onClick={() => router.push(ROUTES.ADMIN.ARTICLES)}
              >
                กลับไปหน้ารายการบทความ
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (error && !article) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={handleCancel}>
            ← กลับ
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">แก้ไขบทความ</h1>
        </div>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => window.location.reload()}
          >
            ลองใหม่อีกครั้ง
          </Button>
        </div>
      </div>
    );
  }

  // เตรียม initial data สำหรับฟอร์ม
  const initialData = article ? {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    imageUrl: article.imageUrl || '',
    videoUrl: article.videoUrl || '',
    categoryId: article.categoryId,
    tagIds: article.tags?.map(t => t.id) || [],
  } : undefined;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={handleCancel}>
          ← กลับ
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">แก้ไขบทความ</h1>
        {article && (
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${
              article.published
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            }`}
          >
            {article.published ? 'เผยแพร่' : 'ฉบับร่าง'}
          </span>
        )}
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
            initialData={initialData}
            categories={categories}
            tags={tags}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isEditMode={true}
            isSubmitting={isSubmitting}
          />
        </CardContent>
      </Card>
    </div>
  );
}
