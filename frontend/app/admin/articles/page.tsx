'use client';

/**
 * Admin Articles List Page
 * หน้ารายการบทความสำหรับ Admin Panel
 * มีฟีเจอร์: Filter, Search, Table, Pagination, Actions
 */

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { API_ENDPOINTS, ROUTES } from '@/lib/constants';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Pagination from '@/components/ui/Pagination';
import type { Article, Category, ApiResponse, PaginationMeta } from '@/types';

/**
 * Filter state สำหรับการกรองบทความ
 */
interface FilterState {
  status: 'all' | 'published' | 'draft';
  categoryId: string;
  search: string;
}

/**
 * แปลงสถานะบทความเป็นข้อความไทย
 */
function getStatusText(published: boolean): string {
  return published ? 'เผยแพร่' : 'ฉบับร่าง';
}

/**
 * แปลงสถานะบทความเป็น CSS classes
 */
function getStatusClasses(published: boolean): string {
  return published
    ? 'bg-green-100 text-green-700'
    : 'bg-yellow-100 text-yellow-700';
}

/**
 * ฟอร์แมตวันที่เป็นภาษาไทย
 */
function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Admin Articles Page Component
 */
export default function ArticlesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State สำหรับข้อมูล
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State สำหรับ filters
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    categoryId: '',
    search: '',
  });

  // State สำหรับการลบ
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  // ดึงค่า page จาก URL params
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  /**
   * โหลดข้อมูล categories สำหรับ dropdown
   */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get<ApiResponse<Category[]>>(
          API_ENDPOINTS.ADMIN.CATEGORIES
        );
        if (response.data.success) {
          setCategories(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };

    fetchCategories();
  }, []);

  /**
   * โหลดข้อมูล articles
   */
  const fetchArticles = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // สร้าง query params
      const params = new URLSearchParams();
      params.set('page', currentPage.toString());
      params.set('limit', '10');

      // backend รับ status=all|published|draft (ไม่ใช่ published=true/false)
      if (filters.status !== 'all') {
        params.set('status', filters.status);
      }

      if (filters.categoryId) {
        params.set('categoryId', filters.categoryId);
      }

      if (filters.search) {
        params.set('search', filters.search);
      }

      // backend ส่งคืน: { success: true, data: Article[], meta: { page, limit, total } }
      const response = await api.get<ApiResponse<Article[]>>(
        `${API_ENDPOINTS.ADMIN.ARTICLES}?${params.toString()}`
      );

      if (response.data.success) {
        // data คือ Article[] โดยตรง, meta อยู่ top-level
        setArticles(response.data.data);
        if (response.data.meta) {
          // คำนวณ totalPages จาก total และ limit
          const limit = parseInt(params.get('limit') || '10', 10);
          setMeta({
            ...response.data.meta,
            totalPages: Math.ceil(response.data.meta.total / limit) || 1,
          });
        }
      }
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลบทความได้');
      console.error('Error fetching articles:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, filters]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  /**
   * จัดการการเปลี่ยนหน้า
   */
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`${ROUTES.ADMIN.ARTICLES}?${params.toString()}`);
  };

  /**
   * จัดการการเปลี่ยน filter
   */
  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  /**
   * รีเซ็ต filters
   */
  const handleResetFilters = () => {
    setFilters({
      status: 'all',
      categoryId: '',
      search: '',
    });
    router.push(ROUTES.ADMIN.ARTICLES);
  };

  /**
   * เปลี่ยนสถานะการเผยแพร่
   */
  const handleTogglePublish = async (article: Article) => {
    try {
      const endpoint = article.published
        ? API_ENDPOINTS.ADMIN.ARTICLE_UNPUBLISH(article.id)
        : API_ENDPOINTS.ADMIN.ARTICLE_PUBLISH(article.id);

      await api.post(endpoint);

      // รีโหลดข้อมูล
      fetchArticles();
    } catch (err) {
      console.error('Error toggling publish status:', err);
      alert('เกิดข้อผิดพลาดในการเปลี่ยนสถานะ');
    }
  };

  /**
   * ลบบทความ
   */
  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);
      await api.delete(API_ENDPOINTS.ADMIN.ARTICLE_BY_ID(id));

      // รีโหลดข้อมูล
      fetchArticles();
      setShowDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting article:', err);
      alert('เกิดข้อผิดพลาดในการลบบทความ');
    } finally {
      setDeletingId(null);
    }
  };

  // Loading state
  if (isLoading && articles.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">จัดการบทความ</h1>
          <div className="h-10 w-32 skeleton rounded-lg" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 skeleton rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">จัดการบทความ</h1>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => fetchArticles()}
          >
            ลองใหม่อีกครั้ง
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">จัดการบทความ</h1>
        <Link href={ROUTES.ADMIN.ARTICLES_NEW}>
          <Button>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            สร้างบทความใหม่
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card variant="bordered">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <Input
                placeholder="ค้นหาบทความ..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">สถานะทั้งหมด</option>
                <option value="published">เผยแพร่</option>
                <option value="draft">ฉบับร่าง</option>
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={filters.categoryId}
                onChange={(e) => handleFilterChange('categoryId', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">หมวดหมู่ทั้งหมด</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Reset Button */}
          {(filters.status !== 'all' || filters.categoryId || filters.search) && (
            <div className="mt-4 flex justify-end">
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                รีเซ็ตตัวกรอง
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Articles Table */}
      <Card variant="bordered">
        <CardContent className="p-0">
          {articles.length === 0 ? (
            <div className="p-8 text-center">
              <svg
                className="w-16 h-16 mx-auto text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="mt-4 text-gray-500">ไม่พบบทความ</p>
              <Link href={ROUTES.ADMIN.ARTICLES_NEW}>
                <Button variant="outline" className="mt-4">
                  สร้างบทความใหม่
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b bg-gray-50">
                    <th className="px-4 py-3 font-medium">หัวข้อ</th>
                    <th className="px-4 py-3 font-medium">หมวดหมู่</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium text-right">ยอดเข้าชม</th>
                    <th className="px-4 py-3 font-medium">วันที่สร้าง</th>
                    <th className="px-4 py-3 font-medium text-right">การกระทำ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {articles.map((article) => (
                    <tr key={article.id} className="hover:bg-gray-50">
                      {/* Title */}
                      <td className="px-4 py-3">
                        <Link
                          href={`${ROUTES.ADMIN.ARTICLES}/${article.id}/edit`}
                          className="text-gray-900 hover:text-primary-600 font-medium line-clamp-1"
                        >
                          {article.title}
                        </Link>
                        <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">
                          {article.excerpt}
                        </p>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3 text-gray-600">
                        {article.category?.name || '-'}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusClasses(article.published)}`}
                        >
                          {getStatusText(article.published)}
                        </span>
                      </td>

                      {/* Views */}
                      <td className="px-4 py-3 text-right text-gray-600">
                        {article.views.toLocaleString()}
                      </td>

                      {/* Created At */}
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {formatDate(article.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {/* Publish/Unpublish */}
                          <button
                            onClick={() => handleTogglePublish(article)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              article.published
                                ? 'text-yellow-600 hover:bg-yellow-50'
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={article.published ? 'ยกเลิกการเผยแพร่' : 'เผยแพร่'}
                          >
                            {article.published ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v3m0 0v3m0-3h3m-3 0H7m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            )}
                          </button>

                          {/* Edit */}
                          <Link
                            href={`${ROUTES.ADMIN.ARTICLES}/${article.id}/edit`}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="แก้ไข"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </Link>

                          {/* Delete */}
                          <button
                            onClick={() => setShowDeleteConfirm(article.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="ลบ"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              ยืนยันการลบบทความ
            </h3>
            <p className="text-gray-600 mb-4">
              คุณแน่ใจหรือไม่ว่าต้องการลบบทความนี้? การกระทำนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(null)}
                disabled={deletingId === showDeleteConfirm}
              >
                ยกเลิก
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(showDeleteConfirm)}
                isLoading={deletingId === showDeleteConfirm}
              >
                ลบบทความ
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
