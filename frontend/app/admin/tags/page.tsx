'use client';

/**
 * Admin Tags Management Page
 * หน้าจัดการแท็กสำหรับ Admin Panel
 * ฟีเจอร์: Create, Edit, Delete
 */

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { Tag, ApiResponse, CreateTagInput, UpdateTagInput } from '@/types';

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
 * State สำหรับฟอร์มสร้าง/แก้ไขแท็ก
 */
interface FormState {
  name: string;
  slug: string;
}

/**
 * ค่าเริ่มต้นของฟอร์ม
 */
const initialFormState: FormState = {
  name: '',
  slug: '',
};

/**
 * Admin Tags Page Component
 */
export default function TagsPage() {
  // State สำหรับข้อมูล
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State สำหรับฟอร์ม
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [isEditing, setIsEditing] = useState<string | null>(null); // ID ของแท็กที่กำลังแก้ไข
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // State สำหรับการลบ
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
    id: string;
    name: string;
  } | null>(null);

  /**
   * โหลดข้อมูลแท็กทั้งหมด
   */
  const fetchTags = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await api.get<ApiResponse<Tag[]>>(API_ENDPOINTS.ADMIN.TAGS);

      if (response.data.success) {
        setTags(response.data.data);
      }
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลแท็กได้');
      console.error('Error fetching tags:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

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
  const handleEdit = (tag: Tag) => {
    setIsEditing(tag.id);
    setFormState({
      name: tag.name,
      slug: tag.slug,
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
      setFormError('กรุณากรอกชื่อแท็ก');
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError(null);

      if (isEditing) {
        // แก้ไขแท็ก
        const updateData: UpdateTagInput = {
          name: formState.name.trim(),
        };

        const response = await api.put<ApiResponse<Tag>>(
          API_ENDPOINTS.ADMIN.TAG_BY_ID(isEditing),
          updateData
        );

        if (response.data.success) {
          // รีเฟรชข้อมูล
          await fetchTags();
          handleCancelEdit();
        }
      } else {
        // สร้างแท็กใหม่
        const createData: CreateTagInput = {
          name: formState.name.trim(),
        };

        const response = await api.post<ApiResponse<Tag>>(
          API_ENDPOINTS.ADMIN.TAGS,
          createData
        );

        if (response.data.success) {
          // รีเฟรชข้อมูล
          await fetchTags();
          setFormState(initialFormState);
        }
      }
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      setFormError(errorMessage || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      console.error('Error saving tag:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * ลบแท็ก
   */
  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);

      const response = await api.delete(API_ENDPOINTS.ADMIN.TAG_BY_ID(id));

      // ตรวจสอบว่าการลบสำเร็จหรือไม่
      if (response.data.success || response.status === 200) {
        // รีเฟรชข้อมูล
        await fetchTags();
        setShowDeleteConfirm(null);
      }
    } catch (err: unknown) {
      const errorData = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data;
      alert(errorData?.error?.message || 'เกิดข้อผิดพลาดในการลบแท็ก');
      console.error('Error deleting tag:', err);
    } finally {
      setDeletingId(null);
    }
  };

  /**
   * เปิด modal ยืนยันการลบ
   */
  const confirmDelete = (tag: Tag) => {
    setShowDeleteConfirm({
      id: tag.id,
      name: tag.name,
    });
  };

  // Loading state
  if (isLoading && tags.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">จัดการแท็ก</h1>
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
        <h1 className="text-2xl font-bold text-gray-900">จัดการแท็ก</h1>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => fetchTags()}>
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
        <h1 className="text-2xl font-bold text-gray-900">จัดการแท็ก</h1>
        <p className="mt-1 text-sm text-gray-500">
          สร้าง แก้ไข และลบแท็กสำหรับจัดหมวดหมู่บทความ
        </p>
      </div>

      {/* Create/Edit Form */}
      <Card variant="bordered">
        <CardContent className="p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {isEditing ? 'แก้ไขแท็ก' : 'สร้างแท็กใหม่'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                ชื่อแท็ก <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <Input
                  id="name"
                  value={formState.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  placeholder="เช่น ChatGPT, React, TypeScript"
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

            {/* Slug (แสดงเฉพาะเมื่อมีค่า) */}
            {formState.slug && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Slug
                </label>
                <code className="text-sm bg-gray-100 px-3 py-2 rounded block">
                  {formState.slug}
                </code>
                <p className="mt-1 text-xs text-gray-500">
                  Slug จะถูกสร้างอัตโนมัติจากชื่อแท็ก
                </p>
              </div>
            )}

            {/* Error Message */}
            {formError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{formError}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button type="submit" isLoading={isSubmitting}>
                {isEditing ? 'บันทึกการแก้ไข' : 'สร้างแท็ก'}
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

      {/* Tags Table */}
      <Card variant="bordered">
        <CardContent className="p-0">
          {tags.length === 0 ? (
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
                  d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                />
              </svg>
              <p className="mt-4 text-gray-500">ยังไม่มีแท็ก</p>
              <p className="text-sm text-gray-400 mt-1">เริ่มสร้างแท็กแรกของคุณได้เลย</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b bg-gray-50">
                    <th className="px-4 py-3 font-medium">ชื่อแท็ก</th>
                    <th className="px-4 py-3 font-medium">Slug</th>
                    <th className="px-4 py-3 font-medium text-center">จำนวนบทความ</th>
                    <th className="px-4 py-3 font-medium">วันที่สร้าง</th>
                    <th className="px-4 py-3 font-medium text-right">การกระทำ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tags.map((tag) => (
                    <tr key={tag.id} className="hover:bg-gray-50">
                      {/* Name */}
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                          {tag.name}
                        </span>
                      </td>

                      {/* Slug */}
                      <td className="px-4 py-3">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {tag.slug}
                        </code>
                      </td>

                      {/* Article Count */}
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            tag._count?.articles && tag._count.articles > 0
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {tag._count?.articles || 0}
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {formatDate(tag.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit */}
                          <button
                            onClick={() => handleEdit(tag)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="แก้ไข"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => confirmDelete(tag)}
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
              ยืนยันการลบแท็ก
            </h3>
            <p className="text-gray-600 mb-4">
              คุณแน่ใจหรือไม่ว่าต้องการลบแท็ก "{showDeleteConfirm.name}"? 
              <br />
              <span className="text-sm text-gray-500">
                แท็กจะถูกถอดออกจากบทความที่ใช้อยู่โดยอัตโนมัติ
              </span>
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(null)}
                disabled={deletingId === showDeleteConfirm.id}
              >
                ยกเลิก
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(showDeleteConfirm.id)}
                isLoading={deletingId === showDeleteConfirm.id}
              >
                ลบแท็ก
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
