'use client';

/**
 * Admin Course List Page
 * หน้ารายการคอร์สเรียนสำหรับ Admin Panel
 * ฟีเจอร์: แสดงตารางคอร์ส, filter ตาม status, publish/unpublish, ลิงก์ไปหน้าแก้ไข
 */

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ROUTES } from '@/lib/constants';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Pagination from '@/components/ui/Pagination';
import type { Course, CourseStatus, CourseLevel, PaginationMeta } from '@/types';
import {
  getCourses,
  publishCourse,
  unpublishCourse,
  deleteCourse,
} from '@/lib/course-api';

/**
 * แปลงสถานะคอร์สเป็นข้อความภาษาไทย
 */
function getStatusLabel(status: CourseStatus): string {
  const labels: Record<CourseStatus, string> = {
    DRAFT: 'ร่าง',
    PUBLISHED: 'เผยแพร่',
    ARCHIVED: 'เก็บถาวร',
  };
  return labels[status];
}

/**
 * สีของ badge ตามสถานะ
 */
function getStatusBadgeColor(status: CourseStatus): string {
  const colors: Record<CourseStatus, string> = {
    DRAFT: 'bg-gray-100 text-gray-700',
    PUBLISHED: 'bg-green-100 text-green-700',
    ARCHIVED: 'bg-red-100 text-red-700',
  };
  return colors[status];
}

/**
 * แปลงระดับความยากเป็นข้อความภาษาไทย
 */
function getLevelLabel(level: CourseLevel): string {
  const labels: Record<CourseLevel, string> = {
    BEGINNER: 'ระดับต้น',
    INTERMEDIATE: 'ระดับกลาง',
    ADVANCED: 'ระดับสูง',
  };
  return labels[level];
}

/**
 * สีของ badge ตามระดับความยาก
 */
function getLevelBadgeColor(level: CourseLevel): string {
  const colors: Record<CourseLevel, string> = {
    BEGINNER: 'bg-green-100 text-green-700',
    INTERMEDIATE: 'bg-yellow-100 text-yellow-700',
    ADVANCED: 'bg-red-100 text-red-700',
  };
  return colors[level];
}

/**
 * ฟอร์แมตราคาเป็นภาษาไทย
 */
function formatPrice(price: string): string {
  const numPrice = parseFloat(price);
  if (numPrice === 0) return 'ฟรี';
  return `฿${numPrice.toLocaleString('th-TH')}`;
}

/**
 * ฟอร์แมตวันที่เป็นภาษาไทย
 */
function formatDate(dateString: string | null): string {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Admin Courses Page Component
 */
export default function CoursesPage() {
  // State สำหรับข้อมูลคอร์ส
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // State สำหรับตัวกรอง
  const [statusFilter, setStatusFilter] = useState<CourseStatus | ''>('');
  const [searchQuery, setSearchQuery] = useState('');

  // State สำหรับการทำงาน
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
    id: string;
    title: string;
  } | null>(null);

  /**
   * โหลดข้อมูลคอร์ส
   */
  const fetchCourses = useCallback(async (page: number = 1) => {
    try {
      setIsLoading(true);
      setError(null);

      const filters = {
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(searchQuery ? { q: searchQuery } : {}),
      };

      const response = await getCourses(
        Object.keys(filters).length > 0 ? filters : undefined,
        page,
        meta.limit
      );

      setCourses(response.courses);
      setMeta(response.meta);
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลคอร์สได้');
      console.error('Error fetching courses:', err);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchQuery, meta.limit]);

  // โหลดข้อมูลเมื่อ component mount หรือตัวกรองเปลี่ยน
  useEffect(() => {
    fetchCourses(1);
  }, [fetchCourses]);

  /**
   * เปลี่ยนหน้า
   */
  const handlePageChange = (page: number) => {
    fetchCourses(page);
  };

  /**
   * เปลี่ยนตัวกรองสถานะ
   */
  const handleStatusFilterChange = (status: CourseStatus | '') => {
    setStatusFilter(status);
  };

  /**
   * ค้นหา
   */
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCourses(1);
  };

  /**
   * เผยแพร่คอร์ส
   */
  const handlePublish = async (id: string) => {
    try {
      setProcessingId(id);
      await publishCourse(id);
      await fetchCourses(meta.page);
    } catch (err) {
      alert('ไม่สามารถเผยแพร่คอร์สได้');
      console.error('Error publishing course:', err);
    } finally {
      setProcessingId(null);
    }
  };

  /**
   * ยกเลิกการเผยแพร่คอร์ส
   */
  const handleUnpublish = async (id: string) => {
    try {
      setProcessingId(id);
      await unpublishCourse(id);
      await fetchCourses(meta.page);
    } catch (err) {
      alert('ไม่สามารถยกเลิกการเผยแพร่คอร์สได้');
      console.error('Error unpublishing course:', err);
    } finally {
      setProcessingId(null);
    }
  };

  /**
   * ลบคอร์ส
   */
  const handleDelete = async (id: string) => {
    try {
      setProcessingId(id);
      await deleteCourse(id);
      await fetchCourses(meta.page);
      setShowDeleteConfirm(null);
    } catch (err) {
      alert('ไม่สามารถลบคอร์สได้');
      console.error('Error deleting course:', err);
    } finally {
      setProcessingId(null);
    }
  };

  /**
   * เปิด modal ยืนยันการลบ
   */
  const confirmDelete = (course: Course) => {
    setShowDeleteConfirm({
      id: course.id,
      title: course.title,
    });
  };

  // Loading state
  if (isLoading && courses.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">จัดการคอร์สเรียน</h1>
            <p className="mt-1 text-sm text-gray-500">
              จัดการคอร์สเรียนทั้งหมดในระบบ
            </p>
          </div>
          <div className="h-10 w-32 skeleton rounded-lg" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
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
        <h1 className="text-2xl font-bold text-gray-900">จัดการคอร์สเรียน</h1>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => fetchCourses(1)}>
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">จัดการคอร์สเรียน</h1>
          <p className="mt-1 text-sm text-gray-500">
            จัดการคอร์สเรียนทั้งหมดในระบบ ({meta.total} รายการ)
          </p>
        </div>
        <Link href={ROUTES.ADMIN.COURSES_NEW}>
          <Button>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            สร้างคอร์สใหม่
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card variant="bordered">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1">
              <div className="flex gap-2">
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาคอร์ส..."
                  className="flex-1"
                />
                <Button type="submit" variant="outline">
                  ค้นหา
                </Button>
              </div>
            </form>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 whitespace-nowrap">สถานะ:</span>
              <select
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value as CourseStatus | '')}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              >
                <option value="">ทั้งหมด</option>
                <option value="DRAFT">ร่าง</option>
                <option value="PUBLISHED">เผยแพร่</option>
                <option value="ARCHIVED">เก็บถาวร</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Courses Table */}
      <Card variant="bordered">
        <CardContent className="p-0">
          {courses.length === 0 ? (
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
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              <p className="mt-4 text-gray-500">ยังไม่มีคอร์สเรียน</p>
              <p className="text-sm text-gray-400 mt-1">เริ่มสร้างคอร์สแรกของคุณได้เลย</p>
              <Link href={ROUTES.ADMIN.COURSES_NEW} className="inline-block mt-4">
                <Button>สร้างคอร์สใหม่</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b bg-gray-50">
                    <th className="px-4 py-3 font-medium">คอร์ส</th>
                    <th className="px-4 py-3 font-medium">ระดับ</th>
                    <th className="px-4 py-3 font-medium">ราคา</th>
                    <th className="px-4 py-3 font-medium text-center">สถานะ</th>
                    <th className="px-4 py-3 font-medium text-center">ลำดับ</th>
                    <th className="px-4 py-3 font-medium">เผยแพร่เมื่อ</th>
                    <th className="px-4 py-3 font-medium text-right">การกระทำ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50">
                      {/* Course Info */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* Cover Image */}
                          <div className="w-16 h-12 rounded bg-gray-200 overflow-hidden flex-shrink-0 relative">
                            {course.coverImageUrl ? (
                              <Image
                                src={course.coverImageUrl}
                                alt={course.title}
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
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
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                              </div>
                            )}
                          </div>
                          {/* Title & Slug */}
                          <div className="min-w-0">
                            <p className="text-gray-900 font-medium truncate">{course.title}</p>
                            <code className="text-xs text-gray-500">/{course.slug}</code>
                          </div>
                        </div>
                      </td>

                      {/* Level */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            getLevelBadgeColor(course.level)
                          }`}
                        >
                          {getLevelLabel(course.level)}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3">
                        <span className="text-gray-900 font-medium">
                          {formatPrice(course.price)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            getStatusBadgeColor(course.status)
                          }`}
                        >
                          {getStatusLabel(course.status)}
                        </span>
                      </td>

                      {/* Sort Order */}
                      <td className="px-4 py-3 text-center">
                        <span className="text-gray-600 text-sm">{course.sortOrder}</span>
                      </td>

                      {/* Published At */}
                      <td className="px-4 py-3 text-gray-500 text-sm">
                        {formatDate(course.publishedAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {/* Edit */}
                          <Link href={`${ROUTES.ADMIN.COURSES}/${course.id}/edit`}>
                            <button
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="แก้ไข"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                          </Link>

                          {/* Publish/Unpublish */}
                          {course.status === 'PUBLISHED' ? (
                            <button
                              onClick={() => handleUnpublish(course.id)}
                              disabled={processingId === course.id}
                              className="p-1.5 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors disabled:opacity-50"
                              title="ยกเลิกการเผยแพร่"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                              </svg>
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePublish(course.id)}
                              disabled={processingId === course.id}
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                              title="เผยแพร่"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            onClick={() => confirmDelete(course)}
                            disabled={processingId === course.id}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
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
      {meta.totalPages > 1 && (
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
              ยืนยันการลบคอร์ส
            </h3>
            <p className="text-gray-600 mb-4">
              คุณแน่ใจหรือไม่ว่าต้องการลบคอร์ส &quot;{showDeleteConfirm.title}&quot;?
              การกระทำนี้จะเปลี่ยนสถานะเป็น &quot;เก็บถาวร&quot; และไม่สามารถย้อนกลับได้
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(null)}
                disabled={processingId === showDeleteConfirm.id}
              >
                ยกเลิก
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(showDeleteConfirm.id)}
                isLoading={processingId === showDeleteConfirm.id}
              >
                ลบคอร์ส
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
