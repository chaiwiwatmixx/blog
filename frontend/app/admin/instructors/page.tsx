'use client';

/**
 * Admin Instructor Management Page
 * หน้าจัดการผู้สอนสำหรับ Admin Panel
 * ฟีเจอร์: Create, Edit, Delete พร้อม avatar preview
 */

import React, { useState, useEffect, useCallback } from 'react';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Image from 'next/image';
import type { Instructor } from '@/types';
import {
  getInstructors,
  createInstructor,
  updateInstructor,
  deleteInstructor,
} from '@/lib/course-api';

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
 * State สำหรับฟอร์มสร้าง/แก้ไขผู้สอน
 */
interface FormState {
  name: string;
  bio: string;
  avatarUrl: string;
}

/**
 * ค่าเริ่มต้นของฟอร์ม
 */
const initialFormState: FormState = {
  name: '',
  bio: '',
  avatarUrl: '',
};

/**
 * Admin Instructors Page Component
 */
export default function InstructorsPage() {
  // State สำหรับข้อมูล
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State สำหรับฟอร์ม
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [isEditing, setIsEditing] = useState<string | null>(null); // ID ของผู้สอนที่กำลังแก้ไข
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // State สำหรับการลบ
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
    id: string;
    name: string;
    hasCourses: boolean;
  } | null>(null);

  // State สำหรับ preview avatar
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  /**
   * โหลดข้อมูลผู้สอนทั้งหมด
   */
  const fetchInstructors = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const data = await getInstructors();
      setInstructors(data);
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลผู้สอนได้');
      console.error('Error fetching instructors:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstructors();
  }, [fetchInstructors]);

  /**
   * จัดการการเปลี่ยนแปลงค่าในฟอร์ม
   */
  const handleFormChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setFormError(null);

    // อัปเดต preview เมื่อกรอก avatarUrl
    if (field === 'avatarUrl') {
      setAvatarPreview(value || null);
      setAvatarError(false);
    }
  };

  /**
   * เปิดโหมดแก้ไข
   */
  const handleEdit = (instructor: Instructor) => {
    setIsEditing(instructor.id);
    setFormState({
      name: instructor.name,
      bio: instructor.bio || '',
      avatarUrl: instructor.avatarUrl || '',
    });
    setAvatarPreview(instructor.avatarUrl || null);
    setAvatarError(false);
    setFormError(null);
  };

  /**
   * ยกเลิกการแก้ไข
   */
  const handleCancelEdit = () => {
    setIsEditing(null);
    setFormState(initialFormState);
    setAvatarPreview(null);
    setAvatarError(false);
    setFormError(null);
  };

  /**
   * ส่งฟอร์ม (สร้างหรือแก้ไข)
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formState.name.trim()) {
      setFormError('กรุณากรอกชื่อผู้สอน');
      return;
    }

    try {
      setIsSubmitting(true);
      setFormError(null);

      if (isEditing) {
        // แก้ไขผู้สอน
        await updateInstructor(isEditing, {
          name: formState.name.trim(),
          bio: formState.bio.trim() || null,
          avatarUrl: formState.avatarUrl.trim() || null,
        });

        // รีเฟรชข้อมูล
        await fetchInstructors();
        handleCancelEdit();
      } else {
        // สร้างผู้สอนใหม่
        await createInstructor({
          name: formState.name.trim(),
          bio: formState.bio.trim() || undefined,
          avatarUrl: formState.avatarUrl.trim() || undefined,
        });

        // รีเฟรชข้อมูล
        await fetchInstructors();
        setFormState(initialFormState);
        setAvatarPreview(null);
      }
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
      setFormError(errorMessage || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      console.error('Error saving instructor:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * ลบผู้สอน
   */
  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id);

      await deleteInstructor(id);

      // รีเฟรชข้อมูล
      await fetchInstructors();
      setShowDeleteConfirm(null);
    } catch (err: unknown) {
      const errorData = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data;
      alert(errorData?.error?.message || 'เกิดข้อผิดพลาดในการลบผู้สอน');
      console.error('Error deleting instructor:', err);
    } finally {
      setDeletingId(null);
    }
  };

  /**
   * เปิด modal ยืนยันการลบ
   */
  const confirmDelete = (instructor: Instructor) => {
    setShowDeleteConfirm({
      id: instructor.id,
      name: instructor.name,
      hasCourses: instructor._count?.courses ? instructor._count.courses > 0 : false,
    });
  };

  /**
   * จัดการ error ของรูปภาพ avatar
   */
  const handleAvatarError = () => {
    setAvatarError(true);
  };

  // Loading state
  if (isLoading && instructors.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">จัดการผู้สอน</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 skeleton rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">จัดการผู้สอน</h1>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => fetchInstructors()}>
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
        <h1 className="text-2xl font-bold text-gray-900">จัดการผู้สอน</h1>
        <p className="mt-1 text-sm text-gray-500">
          สร้าง แก้ไข และลบข้อมูลผู้สอน พร้อมจัดการรูปโปรไฟล์
        </p>
      </div>

      {/* Create/Edit Form */}
      <Card variant="bordered">
        <CardContent className="p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {isEditing ? 'แก้ไขข้อมูลผู้สอน' : 'เพิ่มผู้สอนใหม่'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column - Basic Info */}
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    ชื่อผู้สอน <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="name"
                    value={formState.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    placeholder="เช่น สมชาย ใจดี"
                  />
                </div>

                {/* Bio */}
                <div>
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                    ประวัติย่อ
                  </label>
                  <textarea
                    id="bio"
                    value={formState.bio}
                    onChange={(e) => handleFormChange('bio', e.target.value)}
                    placeholder="ประวัติและความเชี่ยวชาญของผู้สอน"
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              {/* Right Column - Avatar */}
              <div className="space-y-4">
                {/* Avatar URL */}
                <div>
                  <label htmlFor="avatarUrl" className="block text-sm font-medium text-gray-700 mb-1">
                    URL รูปโปรไฟล์
                  </label>
                  <Input
                    id="avatarUrl"
                    value={formState.avatarUrl}
                    onChange={(e) => handleFormChange('avatarUrl', e.target.value)}
                    placeholder="https://example.com/avatar.jpg"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    แนะนำขนาด 200x200 pixels, รองรับ JPG, PNG, WebP
                  </p>
                </div>

                {/* Avatar Preview */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ตัวอย่างรูปโปรไฟล์
                  </label>
                  <div className="flex items-center justify-center w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden relative">
                    {avatarPreview && !avatarError ? (
                      <Image
                        src={avatarPreview}
                        alt="Avatar preview"
                        fill
                        className="object-cover"
                        onError={handleAvatarError}
                        sizes="128px"
                      />
                    ) : (
                      <div className="text-center">
                        <svg
                          className="w-12 h-12 mx-auto text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <span className="text-xs text-gray-500 mt-1">ไม่มีรูป</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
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
                {isEditing ? 'บันทึกการแก้ไข' : 'เพิ่มผู้สอน'}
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

      {/* Instructors Table */}
      <Card variant="bordered">
        <CardContent className="p-0">
          {instructors.length === 0 ? (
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
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <p className="mt-4 text-gray-500">ยังไม่มีผู้สอน</p>
              <p className="text-sm text-gray-400 mt-1">เริ่มเพิ่มผู้สอนคนแรกของคุณได้เลย</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b bg-gray-50">
                    <th className="px-4 py-3 font-medium">รูปโปรไฟล์</th>
                    <th className="px-4 py-3 font-medium">ชื่อผู้สอน</th>
                    <th className="px-4 py-3 font-medium">ประวัติย่อ</th>
                    <th className="px-4 py-3 font-medium text-center">จำนวนคอร์ส</th>
                    <th className="px-4 py-3 font-medium">วันที่สร้าง</th>
                    <th className="px-4 py-3 font-medium text-right">การกระทำ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {instructors.map((instructor) => (
                    <tr key={instructor.id} className="hover:bg-gray-50">
                      {/* Avatar */}
                      <td className="px-4 py-3">
                        <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center relative">
                          {instructor.avatarUrl ? (
                            <Image
                              src={instructor.avatarUrl}
                              alt={instructor.name}
                              fill
                              className="object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                              sizes="48px"
                            />
                          ) : (
                            <svg
                              className="w-6 h-6 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          )}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="px-4 py-3">
                        <span className="text-gray-900 font-medium">{instructor.name}</span>
                      </td>

                      {/* Bio */}
                      <td className="px-4 py-3 text-gray-600 text-sm max-w-xs truncate">
                        {instructor.bio || '-'}
                      </td>

                      {/* Course Count */}
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            instructor._count?.courses && instructor._count.courses > 0
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {instructor._count?.courses || 0}
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {formatDate(instructor.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit */}
                          <button
                            onClick={() => handleEdit(instructor)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="แก้ไข"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => confirmDelete(instructor)}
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
              ยืนยันการลบผู้สอน
            </h3>

            {showDeleteConfirm.hasCourses ? (
              // กรณีมีคอร์สของผู้สอน
              <div className="mb-4">
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3">
                  <p className="text-yellow-800">
                    <strong>ไม่สามารถลบผู้สอน &quot;{showDeleteConfirm.name}&quot; ได้</strong>
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    ผู้สอนนี้มีคอร์สอยู่ กรุณาย้ายหรือลบคอร์สก่อน
                  </p>
                </div>
              </div>
            ) : (
              // กรณีไม่มีคอร์ส
              <p className="text-gray-600 mb-4">
                คุณแน่ใจหรือไม่ว่าต้องการลบผู้สอน &quot;{showDeleteConfirm.name}&quot;? การกระทำนี้ไม่สามารถย้อนกลับได้
              </p>
            )}

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(null)}
                disabled={deletingId === showDeleteConfirm.id}
              >
                {showDeleteConfirm.hasCourses ? 'ปิด' : 'ยกเลิก'}
              </Button>
              {!showDeleteConfirm.hasCourses && (
                <Button
                  variant="danger"
                  onClick={() => handleDelete(showDeleteConfirm.id)}
                  isLoading={deletingId === showDeleteConfirm.id}
                >
                  ลบผู้สอน
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
