'use client';

/**
 * Admin Categories Management Page
 * หน้าจัดการหมวดหมู่สำหรับ Admin Panel
 * ฟีเจอร์: Create, Edit, Delete (ป้องกันการลบหมวดหมู่ที่มีบทความ)
 */

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { Category, ApiResponse, CreateCategoryInput, UpdateCategoryInput } from '@/types';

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
 * State สำหรับฟอร์มสร้าง/แก้ไขหมวดหมู่
 */
interface FormState {
  name: string;
  slug: string;
  description: string;
}

/**
 * ค่าเริ่มต้นของฟอร์ม
 */
const initialFormState: FormState = {
  name: '',
  slug: '',
  description: '',
};

/**
 * Admin Categories Page Component
 */
export default function CategoriesPage() {
  // State สำหรับข้อมูล
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State สำหรับฟอร์ม
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [isEditing, setIsEditing] = useState<string | null>(null); // ID ของหมวดหมู่ที่กำลังแก้ไข
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // State สำหรับการลบ
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
    id: string;
    name: string;
    hasArticles: boolean;
  } | null>(null);

  /**
   * โหลดข้อมูลหมวดหมู่ทั้งหมด
   */
  const fetchCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await api.get<ApiResponse<Category[]>>(API_ENDPOINTS.ADMIN.CATEGORIES);

      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลหมวดหมู่ได้');
      console.error('Error fetching categories:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /**
   * จัดการการเปลี่ยนแปลงค่าในฟอร์ม
   */
  const handleFormChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setFormError(null);
  };

  /**
   * สร้าง slug จากชื่ออัตโนมัติ
   */
  const generateSlug = () => {
    if (!formState.name) return;

    // แปลงชื่อเป็น slug (lowercase, แทนที่ช่องว่างด้วย -, ลบอักขระพิเศษ)
    const slug = formState.name
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');

    setFormState((prev) => ({ ...prev, slug }));
  };

  /**
   * เปิดโหมดแก้ไข
   */
  const handleEdit = (category: Category) => {
    setIsEditing(category.id);
    setFormState({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
    });
    setFormError(null);
  };

  /**
   * ยกเลิกการแก้ไข
   */
  const handleCancelEdit = () => {
    setIsEditing(null);
    setFormState(initialFormState);
    setFormError(null);
  };

  /**
   * ส่งฟอร์ม (สร้างหรือแก้ไข)
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formState.name.trim()) {
      setFormError('กรุณากรอกชื่อหมวดหมู่');
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError(null);

      if (isEditing) {
        // แก้ไขหมวดหมู่
        const updateData: UpdateCategoryInput = {
          name: formState.name.trim(),
          slug: formState.slug.trim() || undefined,
          description: formState.description.trim() || undefined,
        };

        const response = await api.put<ApiResponse<Category>>(
          API_ENDPOINTS.ADMIN.CATEGORY_BY_ID(isEditing),
          updateData
        );

        if (response.data.success) {
          // รีเฟรชข้อมูล
          await fetchCategories();
          handleCancelEdit();
        }
      } else {
        // สร้างหมวดหมู่ใหม่
        const createData: CreateCategoryInput = {
          name: formState.name.trim(),
          slug: formState.slug.trim() || undefined,
          description: formState.description.trim() || undefined,
        };

        const response = await api.post<ApiResponse<Category>>(
          API_ENDPOINTS.ADMIN.CATEGORIES,
          createData
        );

        if (response.data.success) {
          // รีเฟรชข้อมูล
          await fetchCategories();
          setFormState(initialFormState);
        }
      }
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      setFormError(errorMessage || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      console.error('Error saving category:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * ลบหมวดหมู่
   */
  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);

      const response = await api.delete(API_ENDPOINTS.ADMIN.CATEGORY_BY_ID(id));

      // ตรวจสอบว่าการลบสำเร็จหรือไม่
      if (response.data.success || response.status === 200) {
        // รีเฟรชข้อมูล
        await fetchCategories();
        setShowDeleteConfirm(null);
      }
    } catch (err: unknown) {
      const errorData = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data;
      alert(errorData?.error?.message || 'เกิดข้อผิดพลาดในการลบหมวดหมู่');
      console.error('Error deleting category:', err);
    } finally {
      setDeletingId(null);
    }
  };

  /**
   * เปิด modal ยืนยันการลบ
   */
  const confirmDelete = (category: Category) => {
    setShowDeleteConfirm({
      id: category.id,
      name: category.name,
      hasArticles: category._count?.articles ? category._count.articles > 0 : false,
    });
  };

  // Loading state
  if (isLoading && categories.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">จัดการหมวดหมู่</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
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
        <h1 className="text-2xl font-bold text-gray-900">จัดการหมวดหมู่</h1>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => fetchCategories()}>
            ลองใหม่อีกครั้ง
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">จัดการหมวดหมู่</h1>
        <p className="mt-1 text-sm text-gray-500">
          สร้าง แก้ไข และลบหมวดหมู่บทความ
        </p>
      </div>

      {/* Create/Edit Form */}
      <Card variant="bordered">
        <CardContent className="p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {isEditing ? 'แก้ไขหมวดหมู่' : 'สร้างหมวดหมู่ใหม่'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                ชื่อหมวดหมู่ <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <Input
                  id="name"
                  value={formState.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="เช่น AI & Machine Learning"
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={generateSlug}
                  disabled={!formState.name}
                >
                  สร้าง Slug
                </Button>
              </div>
            </div>

            {/* Slug */}
            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">
                Slug (URL-friendly name)
              </label>
              <Input
                id="slug"
                value={formState.slug}
                onChange={(e) => handleFormChange('slug', e.target.value)}
                placeholder="เช่น ai-machine-learning"
              />
              <p className="mt-1 text-xs text-gray-500">
                ปล่อยว่างไว้เพื่อสร้างอัตโนมัติจากชื่อ
              </p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                คำอธิบาย
              </label>
              <textarea
                id="description"
                value={formState.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                placeholder="คำอธิบายหมวดหมู่ (ไม่จำเป็น)"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Error Message */}
            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{formError}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button type="submit" isLoading={isSubmitting}>
                {isEditing ? 'บันทึกการแก้ไข' : 'สร้างหมวดหมู่'}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={handleCancelEdit}>
                  ยกเลิก
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Categories Table */}
      <Card variant="bordered">
        <CardContent className="p-0">
          {categories.length === 0 ? (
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
                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                />
              </svg>
              <p className="mt-4 text-gray-500">ยังไม่มีหมวดหมู่</p>
              <p className="text-sm text-gray-400 mt-1">เริ่มสร้างหมวดหมู่แรกของคุณได้เลย</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b bg-gray-50">
                    <th className="px-4 py-3 font-medium">ชื่อหมวดหมู่</th>
                    <th className="px-4 py-3 font-medium">Slug</th>
                    <th className="px-4 py-3 font-medium">คำอธิบาย</th>
                    <th className="px-4 py-3 font-medium text-center">จำนวนบทความ</th>
                    <th className="px-4 py-3 font-medium">วันที่สร้าง</th>
                    <th className="px-4 py-3 font-medium text-right">การกระทำ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map((category) => (
                    <tr key={category.id} className="hover:bg-gray-50">
                      {/* Name */}
                      <td className="px-4 py-3">
                        <span className="text-gray-900 font-medium">{category.name}</span>
                      </td>

                      {/* Slug */}
                      <td className="px-4 py-3">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {category.slug}
                        </code>
                      </td>

                      {/* Description */}
                      <td className="px-4 py-3 text-gray-600 text-sm max-w-xs truncate">
                        {category.description || '-'}
                      </td>

                      {/* Article Count */}
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            category._count?.articles && category._count.articles > 0
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {category._count?.articles || 0}
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {formatDate(category.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit */}
                          <button
                            onClick={() => handleEdit(category)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="แก้ไข"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => confirmDelete(category)}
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

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              ยืนยันการลบหมวดหมู่
            </h3>

            {showDeleteConfirm.hasArticles ? (
              // กรณีมีบทความในหมวดหมู่
              <div className="mb-4">
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3">
                  <p className="text-yellow-800">
                    <strong>ไม่สามารถลบหมวดหมู่ "{showDeleteConfirm.name}" ได้</strong>
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    หมวดหมู่นี้มีบทความอยู่ กรุณาย้ายหรือลบบทความก่อน
                  </p>
                </div>
              </div>
            ) : (
              // กรณีไม่มีบทความ
              <p className="text-gray-600 mb-4">
                คุณแน่ใจหรือไม่ว่าต้องการลบหมวดหมู่ "{showDeleteConfirm.name}"? การกระทำนี้ไม่สามารถย้อนกลับได้
              </p>
            )}

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(null)}
                disabled={deletingId === showDeleteConfirm.id}
              >
                {showDeleteConfirm.hasArticles ? 'ปิด' : 'ยกเลิก'}
              </Button>
              {!showDeleteConfirm.hasArticles && (
                <Button
                  variant="danger"
                  onClick={() => handleDelete(showDeleteConfirm.id)}
                  isLoading={deletingId === showDeleteConfirm.id}
                >
                  ลบหมวดหมู่
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
