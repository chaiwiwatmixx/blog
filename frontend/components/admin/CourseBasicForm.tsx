'use client';

/**
 * CourseBasicForm Component (T184)
 * ฟอร์มสำหรับกรอกข้อมูลพื้นฐานของคอร์สเรียน
 * มี fields: title, slug, shortDescription, coverImageUrl, price, level, totalDuration, instructorId
 * รองรับการสร้าง slug อัตโนมัติจาก title
 */

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { Instructor, CourseLevel } from '@/types';

/**
 * ระดับความยากของคอร์ส พร้อม label ภาษาไทย
 */
const COURSE_LEVELS: { value: CourseLevel; label: string; color: string }[] = [
  { value: 'BEGINNER', label: 'เริ่มต้น', color: 'bg-green-100 text-green-700' },
  { value: 'INTERMEDIATE', label: 'ระดับกลาง', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'ADVANCED', label: 'ขั้นสูง', color: 'bg-red-100 text-red-700' },
];

/**
 * ข้อมูลฟอร์มพื้นฐานของคอร์ส
 */
export interface CourseBasicFormData {
  title: string;
  slug: string;
  shortDescription: string;
  coverImageUrl: string;
  price: number;
  level: CourseLevel;
  totalDuration: string;
  instructorId: string;
}

/**
 * Props สำหรับ CourseBasicForm
 */
export interface CourseBasicFormProps {
  /** ข้อมูลเริ่มต้น (สำหรับ edit mode) */
  initialData?: Partial<CourseBasicFormData>;
  /** รายการผู้สอน */
  instructors: Instructor[];
  /** Callback เมื่อ submit ฟอร์ม */
  onSubmit: (_data: CourseBasicFormData) => void;
  /** Callback เมื่อมีการเปลี่ยนแปลงข้อมูล (real-time) */
  onChange?: (_data: CourseBasicFormData) => void;
  /** โหมดแก้ไข */
  isEditMode?: boolean;
  /** กำลังบันทึก */
  isSubmitting?: boolean;
  /** CSS classes เพิ่มเติม */
  className?: string;
}

/**
 * แปลง title เป็น slug (kebab-case)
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
 * CourseBasicForm Component
 * ฟอร์มข้อมูลพื้นฐานคอร์สเรียน
 */
export default function CourseBasicForm({
  initialData,
  instructors,
  onSubmit,
  onChange,
  isEditMode = false,
  isSubmitting = false,
  className,
}: CourseBasicFormProps) {
  // State สำหรับข้อมูลฟอร์ม
  const [formData, setFormData] = useState<CourseBasicFormData>({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    shortDescription: initialData?.shortDescription || '',
    coverImageUrl: initialData?.coverImageUrl || '',
    price: initialData?.price ?? 0,
    level: initialData?.level || 'BEGINNER',
    totalDuration: initialData?.totalDuration || '',
    instructorId: initialData?.instructorId || '',
  });

  // State สำหรับการสร้าง slug อัตโนมัติ
  const [autoGenerateSlug, setAutoGenerateSlug] = useState(!isEditMode);

  // State สำหรับ errors
  const [errors, setErrors] = useState<Partial<Record<keyof CourseBasicFormData, string>>>({});

  // State สำหรับแสดง preview รูปภาพ
  const [showImagePreview, setShowImagePreview] = useState(true);

  /**
   * อัพเดท field ในฟอร์ม และส่งข้อมูลกลับไปยัง parent ผ่าน onChange
   */
  const updateField = <K extends keyof CourseBasicFormData>(
    field: K,
    value: CourseBasicFormData[K]
  ) => {
    const newFormData = { ...formData, [field]: value };
    setFormData(newFormData);
    onChange?.(newFormData);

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
      const newFormData = { ...formData, slug };
      setFormData(newFormData);
      onChange?.(newFormData);
    }
  }, [formData.title, autoGenerateSlug]);

  /**
   * ตรวจสอบความถูกต้องของฟอร์ม
   */
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CourseBasicFormData, string>> = {};

    // Title
    if (!formData.title.trim()) {
      newErrors.title = 'กรุณากรอกชื่อคอร์ส';
    } else if (formData.title.length > 200) {
      newErrors.title = 'ชื่อคอร์สต้องไม่เกิน 200 ตัวอักษร';
    }

    // Slug
    if (!formData.slug.trim()) {
      newErrors.slug = 'กรุณากรอก slug';
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Slug ต้องเป็น lowercase, ตัวเลข และ hyphen เท่านั้น';
    }

    // Short Description
    if (!formData.shortDescription.trim()) {
      newErrors.shortDescription = 'กรุณากรอกคำอธิบายสั้น';
    } else if (formData.shortDescription.length > 500) {
      newErrors.shortDescription = 'คำอธิบายต้องไม่เกิน 500 ตัวอักษร';
    }

    // Cover Image URL
    if (!formData.coverImageUrl.trim()) {
      newErrors.coverImageUrl = 'กรุณากรอก URL รูปภาพปก';
    } else if (!isValidUrl(formData.coverImageUrl)) {
      newErrors.coverImageUrl = 'URL รูปภาพไม่ถูกต้อง';
    }

    // Price
    if (formData.price < 0) {
      newErrors.price = 'ราคาต้องไม่ติดลบ';
    }

    // Instructor
    if (!formData.instructorId) {
      newErrors.instructorId = 'กรุณาเลือกผู้สอน';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * จัดการ submit ฟอร์ม
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-6', className)}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* คอลัมน์ซ้าย - ข้อมูลหลัก */}
        <div className="space-y-6">
          {/* ชื่อคอร์ส */}
          <Input
            label="ชื่อคอร์ส"
            placeholder="กรอกชื่อคอร์สเรียน..."
            value={formData.title}
            onChange={(e) => updateField('title', e.target.value)}
            error={errors.title}
            required
          />

          {/* Slug */}
          <div>
            <Input
              label="Slug (URL)"
              placeholder="course-slug-url"
              value={formData.slug}
              onChange={(e) => {
                updateField('slug', e.target.value);
                setAutoGenerateSlug(false);
              }}
              error={errors.slug}
              helperText="ใช้สำหรับ URL ของคอร์ส (เช่น /courses/course-slug)"
              required
            />
            {autoGenerateSlug ? (
              <p className="text-xs text-gray-500 mt-1">
                Slug ถูกสร้างอัตโนมัติจากชื่อคอร์ส
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setAutoGenerateSlug(true)}
                className="text-xs text-primary-600 hover:text-primary-700 mt-1"
              >
                สร้าง slug อัตโนมัติจากชื่อคอร์ส
              </button>
            )}
          </div>

          {/* คำอธิบายสั้น */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              คำอธิบายสั้น <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.shortDescription}
              onChange={(e) => updateField('shortDescription', e.target.value)}
              placeholder="เขียนคำอธิบายสั้นๆ สำหรับคอร์สเรียน..."
              rows={3}
              className={cn(
                'w-full px-3 py-2 border rounded-lg shadow-sm',
                'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent',
                errors.shortDescription ? 'border-red-500' : 'border-gray-300'
              )}
            />
            <div className="flex justify-between mt-1">
              {errors.shortDescription && (
                <p className="text-sm text-red-600">{errors.shortDescription}</p>
              )}
              <p className="text-xs text-gray-500 ml-auto">
                {formData.shortDescription.length}/500
              </p>
            </div>
          </div>

          {/* ระดับความยาก */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ระดับความยาก <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {COURSE_LEVELS.map((level) => (
                <button
                  key={level.value}
                  type="button"
                  onClick={() => updateField('level', level.value)}
                  className={cn(
                    'px-4 py-2 text-sm font-medium rounded-lg border-2 transition-all',
                    formData.level === level.value
                      ? `border-current ${level.color}`
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                  )}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          {/* ราคาและระยะเวลา */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="ราคา (บาท)"
              type="number"
              placeholder="0"
              value={formData.price.toString()}
              onChange={(e) => updateField('price', parseInt(e.target.value) || 0)}
              error={errors.price}
              helperText="0 = ฟรี"
            />
            <Input
              label="ระยะเวลารวม"
              placeholder="เช่น 10 ชั่วโมง 30 นาที"
              value={formData.totalDuration}
              onChange={(e) => updateField('totalDuration', e.target.value)}
              helperText="แสดงเป็นข้อความ เช่น 8 ชั่วโมง"
            />
          </div>

          {/* ผู้สอน */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ผู้สอน <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.instructorId}
              onChange={(e) => updateField('instructorId', e.target.value)}
              className={cn(
                'w-full px-3 py-2 border rounded-lg',
                'focus:outline-none focus:ring-2 focus:ring-primary-500',
                errors.instructorId ? 'border-red-500' : 'border-gray-300'
              )}
            >
              <option value="">เลือกผู้สอน</option>
              {instructors.map((instructor) => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.name}
                </option>
              ))}
            </select>
            {errors.instructorId && (
              <p className="text-sm text-red-600 mt-1">{errors.instructorId}</p>
            )}
          </div>
        </div>

        {/* คอลัมน์ขวา - รูปภาพปก */}
        <div className="space-y-6">
          {/* URL รูปภาพปก */}
          <Input
            label="URL รูปภาพปก"
            placeholder="https://example.com/course-cover.jpg"
            value={formData.coverImageUrl}
            onChange={(e) => updateField('coverImageUrl', e.target.value)}
            error={errors.coverImageUrl}
            required
          />

          {/* Preview รูปภาพปก */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                ตัวอย่างรูปภาพปก
              </label>
              <button
                type="button"
                onClick={() => setShowImagePreview(!showImagePreview)}
                className="text-xs text-primary-600 hover:text-primary-700"
              >
                {showImagePreview ? 'ซ่อน' : 'แสดง'}
              </button>
            </div>

            {showImagePreview && formData.coverImageUrl && isValidUrl(formData.coverImageUrl) ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={formData.coverImageUrl}
                  alt="Course cover preview"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.png';
                  }}
                />
              </div>
            ) : showImagePreview ? (
              <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-400 text-sm">
                  {formData.coverImageUrl ? 'ไม่สามารถโหลดรูปภาพได้' : 'กรอก URL เพื่อดูตัวอย่าง'}
                </p>
              </div>
            ) : null}
          </div>

          {/* ข้อมูลสรุป */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
            <h4 className="font-medium text-gray-900">ข้อมูลสรุป</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">ชื่อคอร์ส:</span>
                <span className="text-gray-900 font-medium">
                  {formData.title || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Slug:</span>
                <span className="text-gray-900 font-mono text-xs">
                  {formData.slug || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">ระดับ:</span>
                <span className={cn(
                  'px-2 py-0.5 rounded text-xs font-medium',
                  COURSE_LEVELS.find(l => l.value === formData.level)?.color
                )}>
                  {COURSE_LEVELS.find(l => l.value === formData.level)?.label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">ราคา:</span>
                <span className="text-gray-900 font-medium">
                  {formData.price === 0 ? 'ฟรี' : `฿${formData.price.toLocaleString()}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <Button
          type="submit"
          isLoading={isSubmitting}
        >
          {isEditMode ? 'บันทึกข้อมูลพื้นฐาน' : 'ถัดไป: รายละเอียดคอร์ส'}
        </Button>
      </div>
    </form>
  );
}
