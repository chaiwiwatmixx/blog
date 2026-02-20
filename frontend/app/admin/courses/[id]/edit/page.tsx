'use client';

/**
 * Edit Course Page (T188)
 * หน้าแก้ไขคอร์สเรียน (Admin)
 * โหลดข้อมูลคอร์สเดิม, แก้ไขข้อมูล, เปลี่ยนสถานะ Draft ↔ Published
 * แสดง status badge และปุ่ม publish/unpublish
 */

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

// Components
import Button from '@/components/ui/Button';
import CourseBasicForm from '@/components/admin/CourseBasicForm';
import CourseDynamicList from '@/components/admin/CourseDynamicList';
import CurriculumEditor from '@/components/admin/CurriculumEditor';
import DynamicRichTextEditor from '@/components/admin/DynamicRichTextEditor';

// API & Types
import {
  getCourse,
  updateCourse,
  publishCourse,
  unpublishCourse,
  getSections,
  addSection,
  updateSection,
  deleteSection,
  addLesson,
  updateLesson,
  deleteLesson,
  getInstructors,
} from '@/lib/course-api';
import type { Instructor, Course, CourseLevel, CourseStatus, CourseSection, CourseLesson } from '@/types';
import type { CourseBasicFormData } from '@/components/admin/CourseBasicForm';
import type { DynamicListItem } from '@/components/admin/CourseDynamicList';
import type { Section } from '@/components/admin/CurriculumEditor';

/**
 * รายการ tabs สำหรับแก้ไขคอร์ส
 */
const TABS = [
  { id: 'basic', label: 'ข้อมูลพื้นฐาน', icon: '📋' },
  { id: 'description', label: 'รายละเอียด', icon: '📝' },
  { id: 'curriculum', label: 'หลักสูตร', icon: '📚' },
  { id: 'details', label: 'ข้อมูลเพิ่มเติม', icon: '📌' },
] as const;

type TabId = typeof TABS[number]['id'];

/**
 * แปลง CourseSection จาก API เป็น Section สำหรับ CurriculumEditor
 */
function convertToEditorSections(apiSections: CourseSection[]): Section[] {
  return apiSections.map((section, index) => ({
    id: section.id,
    title: section.title,
    order: section.order ?? index,
    lessons: (section.lessons || []).map((lesson: CourseLesson, lessonIndex: number) => ({
      id: lesson.id,
      title: lesson.title,
      durationMinutes: lesson.durationMinutes,
      description: lesson.description || undefined,
      order: lesson.order ?? lessonIndex,
    })),
  }));
}

/**
 * Edit Course Page Component
 */
export default function EditCoursePage() {
  const params = useParams();
  const courseId = params.id as string;

  // State สำหรับ tab ที่เลือก
  const [activeTab, setActiveTab] = useState<TabId>('basic');

  // State สำหรับข้อมูล
  const [course, setCourse] = useState<Course | null>(null);
  const [instructors, setInstructors] = useState<Instructor[]>([]);

  // State สำหรับ loading และ error
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // State สำหรับข้อมูลที่แก้ไข
  const [editedBasic, setEditedBasic] = useState<CourseBasicFormData | null>(null);
  const [editedDescription, setEditedDescription] = useState<string>('');
  const [editedSections, setEditedSections] = useState<Section[]>([]);
  const [editedLearnItems, setEditedLearnItems] = useState<DynamicListItem[]>([]);
  const [editedAudiences, setEditedAudiences] = useState<DynamicListItem[]>([]);

  // Load data on mount
  useEffect(() => {
    if (courseId) {
      loadData();
    }
  }, [courseId]);

  /**
   * โหลดข้อมูลคอร์สและผู้สอน
   */
  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // โหลดข้อมูลพร้อมกัน
      const [courseData, instructorsData, sectionsData] = await Promise.all([
        getCourse(courseId),
        getInstructors(),
        getSections(courseId),
      ]);

      setCourse(courseData);
      setInstructors(instructorsData);

      // แปลง sections สำหรับ editor
      const editorSections = convertToEditorSections(sectionsData);
      setEditedSections(editorSections);

      // Set initial form data
      setEditedBasic({
        title: courseData.title,
        slug: courseData.slug,
        shortDescription: courseData.shortDescription,
        coverImageUrl: courseData.coverImageUrl,
        price: parseFloat(courseData.price),
        level: courseData.level,
        totalDuration: courseData.totalDuration || '',
        instructorId: courseData.instructorId,
      });
      setEditedDescription(courseData.fullDescription || '');

      // Convert learnItems and audiences (ถ้ามี)
      if (courseData.learnItems) {
        setEditedLearnItems(courseData.learnItems.map((item, index) => ({
          id: item.id,
          text: item.text,
          order: item.order ?? index,
        })));
      }
      if (courseData.audiences) {
        setEditedAudiences(courseData.audiences.map((item, index) => ({
          id: item.id,
          text: item.text,
          order: item.order ?? index,
        })));
      }

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลคอร์สได้';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * แสดง badge สีตามสถานะคอร์ส
   */
  const getStatusBadge = (status: CourseStatus) => {
    const styles = {
      DRAFT: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      PUBLISHED: 'bg-green-100 text-green-800 border-green-200',
      ARCHIVED: 'bg-gray-100 text-gray-800 border-gray-200',
    };

    const labels = {
      DRAFT: 'ร่าง',
      PUBLISHED: 'เผยแพร่',
      ARCHIVED: 'ถูกเก็บ',
    };

    return (
      <span className={`px-3 py-1 text-sm font-medium rounded-full border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  /**
   * บันทึกการเปลี่ยนแปลงข้อมูลพื้นฐาน
   */
  const handleBasicSubmit = async (data: CourseBasicFormData) => {
    if (!course) return;

    try {
      setIsSubmitting(true);
      setError(null);

      const updateData = {
        title: data.title,
        slug: data.slug,
        shortDescription: data.shortDescription,
        fullDescription: editedDescription || undefined,
        price: data.price,
        level: data.level as CourseLevel,
        totalDuration: data.totalDuration || undefined,
        coverImageUrl: data.coverImageUrl,
        instructorId: data.instructorId,
      };

      const updatedCourse = await updateCourse(courseId, updateData);
      setCourse(updatedCourse);
      setEditedBasic(data);
      setSuccessMessage('บันทึกข้อมูลพื้นฐานสำเร็จ');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึก';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * บันทึกการเปลี่ยนแปลงรายละเอียด
   */
  const handleDescriptionSave = async () => {
    if (!course) return;

    try {
      setIsSubmitting(true);
      setError(null);

      const updatedCourse = await updateCourse(courseId, {
        fullDescription: editedDescription,
      });

      setCourse(updatedCourse);
      setSuccessMessage('บันทึกรายละเอียดสำเร็จ');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึก';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * บันทึกการเปลี่ยนแปลงหลักสูตร (sections และ lessons)
   */
  const handleCurriculumSave = async () => {
    if (!course) return;

    try {
      setIsSubmitting(true);
      setError(null);

      // Sync sections และ lessons กับ API
      const currentApiSections = await getSections(courseId);

      // ลบ sections ที่ถูกลบออก
      for (const apiSection of currentApiSections) {
        if (!editedSections.find(s => s.id === apiSection.id)) {
          await deleteSection(courseId, apiSection.id);
        }
      }

      // เพิ่ม/อัปเดต sections
      for (const section of editedSections) {
        const isNewSection = section.id.startsWith('temp_');

        let sectionId = section.id;
        if (isNewSection) {
          // สร้าง section ใหม่
          const newSection = await addSection(courseId, {
            title: section.title,
            order: section.order,
          });
          sectionId = newSection.id;
        } else {
          // อัปเดต section ที่มีอยู่
          await updateSection(courseId, section.id, {
            title: section.title,
            order: section.order,
          });
        }

        // จัดการ lessons ใน section
        const apiLessons = isNewSection
          ? []
          : (currentApiSections.find((s: CourseSection) => s.id === section.id)?.lessons || []);

        // ลบ lessons ที่ถูกลบออก
        for (const apiLesson of apiLessons) {
          if (!section.lessons.find(l => l.id === apiLesson.id)) {
            await deleteLesson(courseId, sectionId, apiLesson.id);
          }
        }

        // เพิ่ม/อัปเดต lessons
        for (const lesson of section.lessons) {
          const isNewLesson = lesson.id.startsWith('temp_');

          if (isNewLesson) {
            await addLesson(courseId, sectionId, {
              title: lesson.title,
              durationMinutes: lesson.durationMinutes,
              description: lesson.description,
              order: lesson.order,
            });
          } else {
            await updateLesson(courseId, sectionId, lesson.id, {
              title: lesson.title,
              durationMinutes: lesson.durationMinutes,
              description: lesson.description,
              order: lesson.order,
            });
          }
        }
      }

      // Reload data เพื่อให้ IDs ตรงกับ API
      const newSectionsData = await getSections(courseId);
      const newEditorSections = convertToEditorSections(newSectionsData);
      setEditedSections(newEditorSections);

      setSuccessMessage('บันทึกหลักสูตรสำเร็จ');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึกหลักสูตร';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * เปลี่ยนสถานะเป็น Published
   */
  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      setError(null);

      const updatedCourse = await publishCourse(courseId);
      setCourse(updatedCourse);
      setSuccessMessage('เผยแพร่คอร์สสำเร็จ');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเผยแพร่';
      setError(message);
    } finally {
      setIsPublishing(false);
    }
  };

  /**
   * เปลี่ยนสถานะเป็น Draft (ยกเลิกเผยแพร่)
   */
  const handleUnpublish = async () => {
    try {
      setIsPublishing(true);
      setError(null);

      const updatedCourse = await unpublishCourse(courseId);
      setCourse(updatedCourse);
      setSuccessMessage('ยกเลิกการเผยแพร่สำเร็จ');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการยกเลิกการเผยแพร่';
      setError(message);
    } finally {
      setIsPublishing(false);
    }
  };

  /**
   * ตรวจสอบว่ามีการเปลี่ยนแปลงหรือไม่ (สำหรับใช้ในอนาคต)
   */
  // const hasChanges = () => {
  //   if (!course || !editedBasic) return false;
  //   return false;
  // };

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4" />
            <p className="text-gray-600">กำลังโหลดข้อมูลคอร์ส...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !course) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="text-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <Link href="/admin/courses">
            <Button>← กลับไปรายการคอร์ส</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-gray-900">
              แก้ไขคอร์ส: {course?.title}
            </h1>
            {course && getStatusBadge(course.status)}
          </div>
          <p className="text-gray-600">
            จัดการข้อมูลคอร์สเรียนและเปลี่ยนสถานะการเผยแพร่
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/courses">
            <Button variant="outline">← กลับไปรายการคอร์ส</Button>
          </Link>
        </div>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700">{successMessage}</p>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Publish/Unpublish Actions */}
      {course && (
        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">
                สถานะปัจจุบัน: {course.status === 'PUBLISHED' ? 'เผยแพร่' : course.status === 'DRAFT' ? 'ร่าง' : 'ถูกเก็บ'}
              </p>
              {course.publishedAt && (
                <p className="text-sm text-gray-500">
                  เผยแพร่เมื่อ: {new Date(course.publishedAt).toLocaleDateString('th-TH')}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {course.status === 'PUBLISHED' ? (
                <Button
                  variant="outline"
                  onClick={handleUnpublish}
                  isLoading={isPublishing}
                >
                  🚫 ยกเลิกการเผยแพร่
                </Button>
              ) : (
                <Button
                  onClick={handlePublish}
                  isLoading={isPublishing}
                >
                  🚀 เผยแพร่คอร์ส
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 border-b border-gray-200">
          {TABS.map((tab) => (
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
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {/* Tab: Basic Info */}
        {activeTab === 'basic' && editedBasic && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              ข้อมูลพื้นฐาน
            </h2>
            <CourseBasicForm
              initialData={editedBasic}
              instructors={instructors}
              onSubmit={handleBasicSubmit}
              onChange={setEditedBasic}
              isEditMode
              isSubmitting={isSubmitting}
            />
          </div>
        )}

        {/* Tab: Description */}
        {activeTab === 'description' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                รายละเอียดคอร์ส (Full Description)
              </h2>
            </div>
            <p className="text-sm text-gray-600">
              แก้ไขรายละเอียดเต็มของคอร์ส
            </p>
            <DynamicRichTextEditor
              content={editedDescription}
              onChange={setEditedDescription}
              placeholder="เขียนรายละเอียดคอร์สเรียน..."
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setEditedDescription(course?.fullDescription || '')}
              >
                ยกเลิกการเปลี่ยนแปลง
              </Button>
              <Button
                onClick={handleDescriptionSave}
                isLoading={isSubmitting}
              >
                บันทึกรายละเอียด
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
            </div>
            <CurriculumEditor
              sections={editedSections}
              onChange={setEditedSections}
              isLoading={isSubmitting}
            />
            <div className="flex justify-end">
              <Button
                onClick={handleCurriculumSave}
                isLoading={isSubmitting}
              >
                บันทึกหลักสูตร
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
            </div>

            {/* What You'll Learn */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <CourseDynamicList
                title="สิ่งที่จะได้เรียนรู้ (What You\'ll Learn)"
                items={editedLearnItems}
                onChange={setEditedLearnItems}
                placeholder="เช่น เข้าใจพื้นฐาน React Hooks"
                helperText="เพิ่มรายการสิ่งที่ผู้เรียนจะได้รับจากคอร์สนี้"
              />
            </div>

            {/* Target Audience */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <CourseDynamicList
                title="กลุ่มเป้าหมาย (Target Audience)"
                items={editedAudiences}
                onChange={setEditedAudiences}
                placeholder="เช่น ผู้ที่มีพื้นฐาน JavaScript"
                helperText="ระบุกลุ่มคนที่เหมาะสมกับคอร์สนี้"
              />
            </div>
          </div>
        )}
      </div>

      {/* Quick Info Footer */}
      {course && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="text-gray-500">ID:</span>{' '}
              <span className="font-mono">{course.id}</span>
            </div>
            <div>
              <span className="text-gray-500">สร้างเมื่อ:</span>{' '}
              {new Date(course.createdAt).toLocaleDateString('th-TH')}
            </div>
            <div>
              <span className="text-gray-500">แก้ไขล่าสุด:</span>{' '}
              {new Date(course.updatedAt).toLocaleDateString('th-TH')}
            </div>
            <div>
              <span className="text-gray-500">Slug:</span>{' '}
              <span className="font-mono">{course.slug}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
