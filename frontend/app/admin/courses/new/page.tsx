'use client';

/**
 * New Course Page (T187)
 * หน้าสร้างคอร์สเรียนใหม่ (Admin)
 * มี tabs: Basic Info | Description (RichTextEditor) | Curriculum | Details (learnItems, audience)
 * เมื่อบันทึกสำเร็จ redirect ไปหน้า /admin/courses/[id]/edit
 */

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Components
import Button from '@/components/ui/Button';
import CourseBasicForm from '@/components/admin/CourseBasicForm';
import CourseDynamicList from '@/components/admin/CourseDynamicList';
import CurriculumEditor from '@/components/admin/CurriculumEditor';
import DynamicRichTextEditor from '@/components/admin/DynamicRichTextEditor';

// API & Types
import { createCourse, addSection, addLesson } from '@/lib/course-api';
import { getInstructors } from '@/lib/course-api';
import type { Instructor, CourseLevel } from '@/types';
import type { CourseBasicFormData } from '@/components/admin/CourseBasicForm';
import type { DynamicListItem } from '@/components/admin/CourseDynamicList';
import type { Section } from '@/components/admin/CurriculumEditor';

/**
 * รายการ tabs สำหรับสร้างคอร์ส
 */
const TABS = [
  { id: 'basic', label: 'ข้อมูลพื้นฐาน', icon: '📋' },
  { id: 'description', label: 'รายละเอียด', icon: '📝' },
  { id: 'curriculum', label: 'หลักสูตร', icon: '📚' },
  { id: 'details', label: 'ข้อมูลเพิ่มเติม', icon: '📌' },
] as const;

type TabId = typeof TABS[number]['id'];

/**
 * ข้อมูลคอร์สทั้งหมดที่กำลังสร้าง
 */
interface CourseDraft {
  basic: CourseBasicFormData | null;
  fullDescription: string;
  sections: Section[];
  learnItems: DynamicListItem[];
  audiences: DynamicListItem[];
}

/**
 * New Course Page Component
 */
export default function NewCoursePage() {
  const router = useRouter();

  // State สำหรับ tab ที่เลือก
  const [activeTab, setActiveTab] = useState<TabId>('basic');

  // State สำหรับ instructors
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [instructorsLoading, setInstructorsLoading] = useState(true);

  // State สำหรับข้อมูลคอร์ส draft
  const [courseDraft, setCourseDraft] = useState<CourseDraft>({
    basic: null,
    fullDescription: '',
    sections: [],
    learnItems: [],
    audiences: [],
  });

  // State สำหรับ loading และ error
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load instructors on mount
  React.useEffect(() => {
    loadInstructors();
  }, []);

  /**
   * โหลดรายการผู้สอน
   */
  const loadInstructors = async () => {
    try {
      setInstructorsLoading(true);
      const data = await getInstructors();
      setInstructors(data);
    } catch (err) {
      setError('ไม่สามารถโหลดรายการผู้สอนได้');
    } finally {
      setInstructorsLoading(false);
    }
  };

  /**
   * จัดการเมื่อกรอกข้อมูลพื้นฐานเสร็จ
   */
  const handleBasicSubmit = (data: CourseBasicFormData) => {
    setCourseDraft(prev => ({ ...prev, basic: data }));
    setActiveTab('description');
  };

  /**
   * บันทึกคอร์สและหลักสูตรทั้งหมด
   */
  const handleSaveCourse = async () => {
    // ตรวจสอบว่ามีข้อมูลพื้นฐาน
    if (!courseDraft.basic) {
      setError('กรุณากรอกข้อมูลพื้นฐานก่อนบันทึก');
      setActiveTab('basic');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      // 1. สร้างคอร์สใหม่
      const courseInput = {
        title: courseDraft.basic.title,
        slug: courseDraft.basic.slug,
        shortDescription: courseDraft.basic.shortDescription,
        fullDescription: courseDraft.fullDescription || undefined,
        price: courseDraft.basic.price,
        level: courseDraft.basic.level as CourseLevel,
        totalDuration: courseDraft.basic.totalDuration || undefined,
        coverImageUrl: courseDraft.basic.coverImageUrl,
        instructorId: courseDraft.basic.instructorId,
      };

      const course = await createCourse(courseInput);

      // 2. สร้าง sections และ lessons (ถ้ามี)
      if (courseDraft.sections.length > 0) {
        for (const section of courseDraft.sections) {
          const createdSection = await addSection(course.id, {
            title: section.title,
            order: section.order,
          });

          // สร้าง lessons ใน section
          for (const lesson of section.lessons) {
            await addLesson(course.id, createdSection.id, {
              title: lesson.title,
              durationMinutes: lesson.durationMinutes,
              description: lesson.description,
              order: lesson.order,
            });
          }
        }
      }

      // 3. บันทึกสำเร็จ - redirect ไปหน้า edit
      router.push(`/admin/courses/${course.id}/edit`);

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกคอร์ส';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * ตรวจสอบว่าสามารถบันทึกได้หรือไม่
   */
  const canSave = courseDraft.basic !== null;

  /**
   * แสดงสถานะของแต่ละ tab
   */
  const getTabStatus = (tabId: TabId): 'complete' | 'incomplete' | 'empty' => {
    switch (tabId) {
      case 'basic':
        return courseDraft.basic ? 'complete' : 'empty';
      case 'description':
        return courseDraft.fullDescription ? 'complete' : 'empty';
      case 'curriculum':
        return courseDraft.sections.length > 0 ? 'complete' : 'empty';
      case 'details':
        return courseDraft.learnItems.length > 0 || courseDraft.audiences.length > 0
          ? 'complete'
          : 'empty';
      default:
        return 'empty';
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">สร้างคอร์สใหม่</h1>
          <p className="text-gray-600 mt-1">
            กรอกข้อมูลคอร์สเรียนใหม่ตามขั้นตอนด้านล่าง
          </p>
        </div>
        <Link href="/admin/courses">
          <Button variant="outline">← กลับไปรายการคอร์ส</Button>
        </Link>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 border-b border-gray-200">
          {TABS.map((tab) => {
            const status = getTabStatus(tab.id);
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors
                  ${activeTab === tab.id
                    ? 'border-b-2 border-primary-600 text-primary-600'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }
                `}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {status === 'complete' && (
                  <span className="w-2 h-2 bg-green-500 rounded-full" title="ข้อมูลครบถ้วน" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {/* Tab: Basic Info */}
        {activeTab === 'basic' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              ข้อมูลพื้นฐาน
            </h2>
            {instructorsLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
              </div>
            ) : instructors.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-red-500 mb-2">ยังไม่มีผู้สอนในระบบ</p>
                <Link href="/admin/instructors">
                  <Button>ไปเพิ่มผู้สอน</Button>
                </Link>
              </div>
            ) : (
              <CourseBasicForm
                instructors={instructors}
                onSubmit={handleBasicSubmit}
                onChange={(data) => setCourseDraft(prev => ({ ...prev, basic: data }))}
                isSubmitting={isSubmitting}
              />
            )}
          </div>
        )}

        {/* Tab: Description */}
        {activeTab === 'description' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                รายละเอียดคอร์ส (Full Description)
              </h2>
              <Button
                variant="outline"
                onClick={() => setActiveTab('basic')}
              >
                ← ย้อนกลับ
              </Button>
            </div>
            <p className="text-sm text-gray-600">
              เขียนรายละเอียดเต็มของคอร์ส จะแสดงในหน้ารายละเอียดคอร์ส
            </p>
            <DynamicRichTextEditor
              content={courseDraft.fullDescription}
              onChange={(html) => setCourseDraft(prev => ({ ...prev, fullDescription: html }))}
              placeholder="เขียนรายละเอียดคอร์สเรียน..."
            />
            <div className="flex justify-end">
              <Button
                onClick={() => setActiveTab('curriculum')}
                variant={courseDraft.fullDescription ? 'outline' : 'primary'}
              >
                {courseDraft.fullDescription ? 'ข้ามไปหลักสูตร →' : 'ถัดไป: หลักสูตร →'}
              </Button>
            </div>
          </div>
        )}

        {/* Tab: Curriculum */}
        {activeTab === 'curriculum' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  หลักสูตร (Curriculum)
                </h2>
                <p className="text-sm text-gray-600">
                  จัดการหัวข้อและบทเรียนในคอร์ส
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => setActiveTab('description')}
              >
                ← ย้อนกลับ
              </Button>
            </div>
            <CurriculumEditor
              sections={courseDraft.sections}
              onChange={(sections) => setCourseDraft(prev => ({ ...prev, sections }))}
            />
            <div className="flex justify-end">
              <Button
                onClick={() => setActiveTab('details')}
                variant={courseDraft.sections.length > 0 ? 'outline' : 'primary'}
              >
                {courseDraft.sections.length > 0 ? 'ข้ามไปข้อมูลเพิ่มเติม →' : 'ถัดไป: ข้อมูลเพิ่มเติม →'}
              </Button>
            </div>
          </div>
        )}

        {/* Tab: Details (learnItems, audiences) */}
        {activeTab === 'details' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                ข้อมูลเพิ่มเติม
              </h2>
              <Button
                variant="outline"
                onClick={() => setActiveTab('curriculum')}
              >
                ← ย้อนกลับ
              </Button>
            </div>

            {/* What You'll Learn */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <CourseDynamicList
                title="สิ่งที่จะได้เรียนรู้ (What You\'ll Learn)"
                items={courseDraft.learnItems}
                onChange={(items) => setCourseDraft(prev => ({ ...prev, learnItems: items }))}
                placeholder="เช่น เข้าใจพื้นฐาน React Hooks"
                helperText="เพิ่มรายการสิ่งที่ผู้เรียนจะได้รับจากคอร์สนี้"
              />
            </div>

            {/* Target Audience */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <CourseDynamicList
                title="กลุ่มเป้าหมาย (Target Audience)"
                items={courseDraft.audiences}
                onChange={(items) => setCourseDraft(prev => ({ ...prev, audiences: items }))}
                placeholder="เช่น ผู้ที่มีพื้นฐาน JavaScript"
                helperText="ระบุกลุ่มคนที่เหมาะสมกับคอร์สนี้"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          {canSave ? (
            <span className="text-green-600">
              ✓ พร้อมบันทึก (สามารถเพิ่มข้อมูลเพิ่มเติมได้ภายหลัง)
            </span>
          ) : (
            <span>
              กรุณากรอกข้อมูลพื้นฐานก่อนบันทึก
            </span>
          )}
        </div>
        <div className="flex gap-3">
          <Link href="/admin/courses">
            <Button variant="outline" disabled={isSubmitting}>
              ยกเลิก
            </Button>
          </Link>
          <Button
            onClick={handleSaveCourse}
            isLoading={isSubmitting}
            disabled={!canSave || isSubmitting}
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกคอร์ส'}
          </Button>
        </div>
      </div>
    </div>
  );
}
