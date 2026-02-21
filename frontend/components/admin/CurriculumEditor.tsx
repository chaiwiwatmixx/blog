'use client';

/**
 * CurriculumEditor Component (T186)
 * Component สำหรับจัดการหลักสูตรคอร์ส (Sections และ Lessons)
 * รองรับการเพิ่ม/แก้ไข/ลบ Section และ Lesson พร้อม reorder ได้
 * ใช้ nested structure: Section มี Lessons อยู่ภายใน
 */

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

/**
 * ข้อมูลบทเรียน (Lesson)
 */
export interface Lesson {
  id: string;
  title: string;
  durationMinutes: number;
  description?: string;
  order: number;
}

/**
 * ข้อมูลหัวข้อในเนื้อหา (Section)
 */
export interface Section {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

/**
 * Props สำหรับ CurriculumEditor
 */
export interface CurriculumEditorProps {
  /** รายการ Section พร้อม Lessons */
  sections: Section[];
  /** Callback เมื่อ Sections เปลี่ยนแปลง */
  onChange: (_sections: Section[]) => void;
  /** กำลังบันทึกข้อมูล */
  isLoading?: boolean;
  /** CSS classes เพิ่มเติม */
  className?: string;
}

/**
 * สร้าง ID แบบ unique สำหรับ item ใหม่
 */
function generateId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * CurriculumEditor Component
 * จัดการหลักสูตรแบบ nested (Sections → Lessons)
 */
export default function CurriculumEditor({
  sections,
  onChange,
  isLoading = false,
  className,
}: CurriculumEditorProps) {
  // State สำหรับจัดการ expand/collapse sections
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(sections.map(s => s.id))
  );

  // State สำหรับสร้าง Section ใหม่
  const [newSectionTitle, setNewSectionTitle] = useState('');

  // State สำหรับสร้าง Lesson ใหม่ในแต่ละ section
  const [newLessonInputs, setNewLessonInputs] = useState<Record<string, { title: string; duration: string }>>({});

  // State สำหรับแก้ไข Section
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingSectionTitle, setEditingSectionTitle] = useState('');

  // State สำหรับแก้ไข Lesson
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [editingLessonData, setEditingLessonData] = useState<{ title: string; duration: string; description: string }>({
    title: '',
    duration: '',
    description: '',
  });

  // State สำหรับ error messages
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ==================== Section Management ====================

  /**
   * Toggle expand/collapse section
   */
  const toggleSection = useCallback((sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  }, []);

  /**
   * เพิ่ม Section ใหม่
   */
  const handleAddSection = useCallback(() => {
    if (!newSectionTitle.trim()) {
      setErrors({ section: 'กรุณากรอกชื่อหัวข้อ' });
      return;
    }

    const newSection: Section = {
      id: generateId(),
      title: newSectionTitle.trim(),
      order: sections.length,
      lessons: [],
    };

    const updatedSections = [...sections, newSection];
    onChange(updatedSections);

    // Auto expand new section
    setExpandedSections(prev => new Set(prev).add(newSection.id));
    setNewSectionTitle('');
    setErrors({});
  }, [newSectionTitle, sections, onChange]);

  /**
   * ลบ Section
   */
  const handleDeleteSection = useCallback((sectionId: string) => {
    const filteredSections = sections.filter(s => s.id !== sectionId);
    // Recalculate order
    const updatedSections = filteredSections.map((s, index) => ({
      ...s,
      order: index,
    }));
    onChange(updatedSections);
  }, [sections, onChange]);

  /**
   * เริ่มแก้ไข Section
   */
  const handleStartEditSection = useCallback((section: Section) => {
    setEditingSectionId(section.id);
    setEditingSectionTitle(section.title);
  }, []);

  /**
   * บันทึกการแก้ไข Section
   */
  const handleSaveSection = useCallback(() => {
    if (!editingSectionTitle.trim()) {
      setErrors({ section: 'ชื่อหัวข้อไม่สามารถว่างได้' });
      return;
    }

    const updatedSections = sections.map(s =>
      s.id === editingSectionId
        ? { ...s, title: editingSectionTitle.trim() }
        : s
    );

    onChange(updatedSections);
    setEditingSectionId(null);
    setEditingSectionTitle('');
    setErrors({});
  }, [editingSectionId, editingSectionTitle, sections, onChange]);

  /**
   * ย้าย Section ขึ้น
   */
  const handleMoveSectionUp = useCallback((index: number) => {
    if (index === 0) return;

    const newSections = [...sections];
    [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];

    const updatedSections = newSections.map((s, idx) => ({ ...s, order: idx }));
    onChange(updatedSections);
  }, [sections, onChange]);

  /**
   * ย้าย Section ลง
   */
  const handleMoveSectionDown = useCallback((index: number) => {
    if (index === sections.length - 1) return;

    const newSections = [...sections];
    [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];

    const updatedSections = newSections.map((s, idx) => ({ ...s, order: idx }));
    onChange(updatedSections);
  }, [sections, onChange]);

  // ==================== Lesson Management ====================

  /**
   * เพิ่ม Lesson ใหม่ใน Section
   */
  const handleAddLesson = useCallback((sectionId: string) => {
    const input = newLessonInputs[sectionId] || { title: '', duration: '' };

    if (!input.title.trim()) {
      setErrors({ [`lesson-${sectionId}`]: 'กรุณากรอกชื่อบทเรียน' });
      return;
    }

    const newLesson: Lesson = {
      id: generateId(),
      title: input.title.trim(),
      durationMinutes: parseInt(input.duration) || 0,
      order: sections.find(s => s.id === sectionId)?.lessons.length || 0,
    };

    const updatedSections = sections.map(s =>
      s.id === sectionId
        ? { ...s, lessons: [...s.lessons, newLesson] }
        : s
    );

    onChange(updatedSections);
    setNewLessonInputs(prev => ({ ...prev, [sectionId]: { title: '', duration: '' } }));
    setErrors({});
  }, [newLessonInputs, sections, onChange]);

  /**
   * ลบ Lesson
   */
  const handleDeleteLesson = useCallback((sectionId: string, lessonId: string) => {
    const updatedSections = sections.map(s =>
      s.id === sectionId
        ? {
            ...s,
            lessons: s.lessons
              .filter(l => l.id !== lessonId)
              .map((l, index) => ({ ...l, order: index })),
          }
        : s
    );

    onChange(updatedSections);
  }, [sections, onChange]);

  /**
   * เริ่มแก้ไข Lesson
   */
  const handleStartEditLesson = useCallback((_sectionId: string, lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setEditingLessonData({
      title: lesson.title,
      duration: lesson.durationMinutes.toString(),
      description: lesson.description || '',
    });
  }, []);

  /**
   * บันทึกการแก้ไข Lesson
   */
  const handleSaveLesson = useCallback((sectionId: string) => {
    if (!editingLessonData.title.trim()) {
      setErrors({ [`lesson-${sectionId}`]: 'ชื่อบทเรียนไม่สามารถว่างได้' });
      return;
    }

    const updatedSections = sections.map(s =>
      s.id === sectionId
        ? {
            ...s,
            lessons: s.lessons.map(l =>
              l.id === editingLessonId
                ? {
                    ...l,
                    title: editingLessonData.title.trim(),
                    durationMinutes: parseInt(editingLessonData.duration) || 0,
                    description: editingLessonData.description.trim() || undefined,
                  }
                : l
            ),
          }
        : s
    );

    onChange(updatedSections);
    setEditingLessonId(null);
    setEditingLessonData({ title: '', duration: '', description: '' });
    setErrors({});
  }, [editingLessonId, editingLessonData, sections, onChange]);

  /**
   * ย้าย Lesson ขึ้น
   */
  const handleMoveLessonUp = useCallback((sectionId: string, lessonIndex: number) => {
    if (lessonIndex === 0) return;

    const updatedSections = sections.map(s => {
      if (s.id !== sectionId) return s;

      const newLessons = [...s.lessons];
      [newLessons[lessonIndex - 1], newLessons[lessonIndex]] = [newLessons[lessonIndex], newLessons[lessonIndex - 1]];

      return {
        ...s,
        lessons: newLessons.map((l, idx) => ({ ...l, order: idx })),
      };
    });

    onChange(updatedSections);
  }, [sections, onChange]);

  /**
   * ย้าย Lesson ลง
   */
  const handleMoveLessonDown = useCallback((sectionId: string, lessonIndex: number, totalLessons: number) => {
    if (lessonIndex === totalLessons - 1) return;

    const updatedSections = sections.map(s => {
      if (s.id !== sectionId) return s;

      const newLessons = [...s.lessons];
      [newLessons[lessonIndex], newLessons[lessonIndex + 1]] = [newLessons[lessonIndex + 1], newLessons[lessonIndex]];

      return {
        ...s,
        lessons: newLessons.map((l, idx) => ({ ...l, order: idx })),
      };
    });

    onChange(updatedSections);
  }, [sections, onChange]);

  /**
   * อัปเดต input สำหรับ lesson ใหม่
   */
  const updateLessonInput = useCallback((sectionId: string, field: 'title' | 'duration', value: string) => {
    setNewLessonInputs(prev => ({
      ...prev,
      [sectionId]: {
        ...prev[sectionId],
        [field]: value,
      },
    }));
    if (errors[`lesson-${sectionId}`]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[`lesson-${sectionId}`];
        return newErrors;
      });
    }
  }, [errors]);

  // คำนวณสถิติ
  const totalLessons = sections.reduce((sum, s) => sum + s.lessons.length, 0);
  const totalDuration = sections.reduce((sum, s) =>
    sum + s.lessons.reduce((lessonSum, l) => lessonSum + l.durationMinutes, 0), 0
  );

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header Stats */}
      <div className="flex items-center gap-4 text-sm">
        <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
          <span className="font-medium">{sections.length}</span> หัวข้อ
        </div>
        <div className="px-3 py-1 bg-green-50 text-green-700 rounded-full">
          <span className="font-medium">{totalLessons}</span> บทเรียน
        </div>
        <div className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full">
          <span className="font-medium">{Math.ceil(totalDuration / 60)}</span> ชั่วโมง
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        {sections.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <p className="text-gray-500 mb-2">ยังไม่มีหัวข้อในหลักสูตร</p>
            <p className="text-sm text-gray-400">เพิ่มหัวข้อแรกเพื่อเริ่มสร้างเนื้อหาคอร์ส</p>
          </div>
        ) : (
          sections.map((section, sectionIndex) => (
            <div
              key={section.id}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              {/* Section Header */}
              <div className="flex items-center gap-2 p-3 bg-gray-50 border-b border-gray-200">
                {/* Expand/Collapse Button */}
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <svg
                    className={cn(
                      'w-4 h-4 transition-transform',
                      expandedSections.has(section.id) ? 'rotate-180' : ''
                    )}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Section Number */}
                <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-xs font-medium text-gray-600 bg-gray-200 rounded">
                  {sectionIndex + 1}
                </span>

                {/* Section Title */}
                <div className="flex-1 min-w-0">
                  {editingSectionId === section.id ? (
                    <div className="flex gap-2">
                      <Input
                        value={editingSectionTitle}
                        onChange={(e) => setEditingSectionTitle(e.target.value)}
                        className="flex-1"
                        autoFocus
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleSaveSection}
                      >
                        บันทึก
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingSectionId(null);
                          setEditingSectionTitle('');
                        }}
                      >
                        ยกเลิก
                      </Button>
                    </div>
                  ) : (
                    <h4 className="font-medium text-gray-900 truncate">{section.title}</h4>
                  )}
                </div>

                {/* Section Actions */}
                {editingSectionId !== section.id && (
                  <div className="flex items-center gap-1">
                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => handleStartEditSection(section)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="แก้ไขชื่อหัวข้อ"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>

                    {/* Move Up */}
                    <button
                      type="button"
                      onClick={() => handleMoveSectionUp(sectionIndex)}
                      disabled={sectionIndex === 0}
                      className="p-1.5 text-gray-500 hover:bg-gray-200 rounded transition-colors disabled:opacity-30"
                      title="ย้ายขึ้น"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </button>

                    {/* Move Down */}
                    <button
                      type="button"
                      onClick={() => handleMoveSectionDown(sectionIndex)}
                      disabled={sectionIndex === sections.length - 1}
                      className="p-1.5 text-gray-500 hover:bg-gray-200 rounded transition-colors disabled:opacity-30"
                      title="ย้ายลง"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleDeleteSection(section.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="ลบหัวข้อ"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {/* Lessons List (Collapsible) */}
              {expandedSections.has(section.id) && (
                <div className="p-3 space-y-2">
                  {section.lessons.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-4">
                      ยังไม่มีบทเรียนในหัวข้อนี้
                    </p>
                  ) : (
                    section.lessons.map((lesson, lessonIndex) => (
                      <div
                        key={lesson.id}
                        className={cn(
                          'flex items-center gap-2 p-2 rounded transition-colors',
                          editingLessonId === lesson.id
                            ? 'bg-primary-50'
                            : 'bg-white border border-gray-100 hover:border-gray-200'
                        )}
                      >
                        {/* Lesson Number */}
                        <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-xs text-gray-500">
                          {lessonIndex + 1}
                        </span>

                        {/* Lesson Content */}
                        <div className="flex-1 min-w-0">
                          {editingLessonId === lesson.id ? (
                            <div className="space-y-2">
                              <Input
                                value={editingLessonData.title}
                                onChange={(e) => setEditingLessonData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="ชื่อบทเรียน"
                                className="w-full"
                              />
                              <div className="flex gap-2">
                                <Input
                                  type="number"
                                  value={editingLessonData.duration}
                                  onChange={(e) => setEditingLessonData(prev => ({ ...prev, duration: e.target.value }))}
                                  placeholder="นาที"
                                  className="w-24"
                                />
                                <Input
                                  value={editingLessonData.description}
                                  onChange={(e) => setEditingLessonData(prev => ({ ...prev, description: e.target.value }))}
                                  placeholder="คำอธิบายเพิ่มเติม (ไม่บังคับ)"
                                  className="flex-1"
                                />
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-sm text-gray-900 truncate">{lesson.title}</p>
                              {lesson.description && (
                                <p className="text-xs text-gray-500 truncate">{lesson.description}</p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Duration */}
                        {editingLessonId !== lesson.id && (
                          <span className="text-xs text-gray-500 flex-shrink-0">
                            {lesson.durationMinutes > 0 ? `${lesson.durationMinutes} นาที` : '-'}
                          </span>
                        )}

                        {/* Lesson Actions */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {editingLessonId === lesson.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveLesson(section.id)}
                                className="p-1 text-green-600 hover:bg-green-50 rounded"
                                title="บันทึก"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingLessonId(null);
                                  setEditingLessonData({ title: '', duration: '', description: '' });
                                }}
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded"
                                title="ยกเลิก"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleStartEditLesson(section.id, lesson)}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                title="แก้ไข"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveLessonUp(section.id, lessonIndex)}
                                disabled={lessonIndex === 0}
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded disabled:opacity-30"
                                title="ย้ายขึ้น"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveLessonDown(section.id, lessonIndex, section.lessons.length)}
                                disabled={lessonIndex === section.lessons.length - 1}
                                className="p-1 text-gray-500 hover:bg-gray-100 rounded disabled:opacity-30"
                                title="ย้ายลง"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLesson(section.id, lesson.id)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="ลบ"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  {/* Add New Lesson Form */}
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex gap-2">
                      <Input
                        placeholder="ชื่อบทเรียนใหม่..."
                        value={newLessonInputs[section.id]?.title || ''}
                        onChange={(e) => updateLessonInput(section.id, 'title', e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        placeholder="นาที"
                        value={newLessonInputs[section.id]?.duration || ''}
                        onChange={(e) => updateLessonInput(section.id, 'duration', e.target.value)}
                        className="w-20"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleAddLesson(section.id)}
                        disabled={!newLessonInputs[section.id]?.title?.trim()}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </Button>
                    </div>
                    {errors[`lesson-${section.id}`] && (
                      <p className="text-xs text-red-600 mt-1">{errors[`lesson-${section.id}`]}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add New Section Form */}
      <div className="pt-4 border-t border-gray-200">
        <div className="flex gap-2">
          <Input
            placeholder="ชื่อหัวข้อใหม่..."
            value={newSectionTitle}
            onChange={(e) => {
              setNewSectionTitle(e.target.value);
              if (errors.section) setErrors({});
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSection();
              }
            }}
            className="flex-1"
          />
          <Button
            type="button"
            onClick={handleAddSection}
            disabled={!newSectionTitle.trim() || isLoading}
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            เพิ่มหัวข้อ
          </Button>
        </div>
        {errors.section && (
          <p className="text-sm text-red-600 mt-1">{errors.section}</p>
        )}
      </div>
    </div>
  );
}
