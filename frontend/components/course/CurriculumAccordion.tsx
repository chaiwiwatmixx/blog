'use client';

import React, { useState } from 'react';
import { CourseSection, CourseLesson } from '@/types';
import { cn } from '@/lib/utils';

// อินเตอร์เฟซสำหรับ props ของ CurriculumAccordion
interface CurriculumAccordionProps {
  sections: CourseSection[];
  defaultExpanded?: boolean;
  className?: string;
}

/**
 * ฟอร์แมตระยะเวลาบทเรียน
 * แสดงเป็น "X นาที"
 */
function formatLessonDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} นาที`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} ชั่วโมง`;
  }
  return `${hours} ชั่วโมง ${remainingMinutes} นาที`;
}

/**
 * คำนวณจำนวนบทเรียนและระยะเวลารวมของ section
 */
function calculateSectionStats(lessons: CourseLesson[] | undefined) {
  if (!lessons || lessons.length === 0) {
    return { count: 0, duration: 0 };
  }
  const count = lessons.length;
  const duration = lessons.reduce((total, lesson) => total + lesson.durationMinutes, 0);
  return { count, duration };
}

/**
 * คอมโพเนนต์ CurriculumAccordion สำหรับแสดงหลักสูตรของคอร์ส
 * - expand/collapse ต่อ section
 * - แสดง lesson title + durationMinutes
 * - แสดง total lesson count และ total duration ที่ section header
 */
export default function CurriculumAccordion({
  sections,
  defaultExpanded = false,
  className,
}: CurriculumAccordionProps) {
  // State สำหรับเก็บ section ที่เปิดอยู่
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    defaultExpanded ? new Set(sections.map(s => s.id)) : new Set()
  );

  // สลับการ expand/collapse section
  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  // ถ้าไม่มี sections
  if (!sections || sections.length === 0) {
    return (
      <div className={cn('text-gray-500 text-center py-8', className)}>
        ยังไม่มีเนื้อหาหลักสูตร
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {sections.map((section, index) => {
        const isExpanded = expandedSections.has(section.id);
        const stats = calculateSectionStats(section.lessons);
        const sortedLessons = section.lessons
          ? [...section.lessons].sort((a, b) => a.order - b.order)
          : [];

        return (
          <div
            key={section.id}
            className="border border-gray-200 rounded-lg overflow-hidden"
          >
            {/* Section Header - กดเพื่อ expand/collapse */}
            <button
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                {/* หมายเลข Section */}
                <span className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-primary-100 text-primary-700 text-sm font-semibold rounded-full">
                  {index + 1}
                </span>
                {/* ชื่อ Section */}
                <span className="font-medium text-gray-900">{section.title}</span>
              </div>

              <div className="flex items-center gap-4">
                {/* สถิติ Section */}
                <span className="text-sm text-gray-500 hidden sm:inline">
                  {stats.count} บทเรียน • {formatLessonDuration(stats.duration)}
                </span>

                {/* ไอคอน expand/collapse */}
                <svg
                  className={cn(
                    'w-5 h-5 text-gray-400 transition-transform',
                    isExpanded && 'transform rotate-180'
                  )}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </button>

            {/* Lessons List - แสดงเมื่อ expand */}
            {isExpanded && sortedLessons.length > 0 && (
              <div className="divide-y divide-gray-100">
                {sortedLessons.map((lesson, lessonIndex) => (
                  <div
                    key={lesson.id}
                    className="flex items-center gap-3 p-4 bg-white hover:bg-gray-50"
                  >
                    {/* ไอคอนบทเรียน */}
                    <svg
                      className="w-5 h-5 text-gray-400 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>

                    {/* ข้อมูลบทเรียน */}
                    <div className="flex-1 min-w-0">
                      <span className="text-sm text-gray-900">
                        {lessonIndex + 1}. {lesson.title}
                      </span>
                      {lesson.description && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                          {lesson.description}
                        </p>
                      )}
                    </div>

                    {/* ระยะเวลา */}
                    <span className="text-sm text-gray-500 flex-shrink-0">
                      {formatLessonDuration(lesson.durationMinutes)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* แสดงถ้าไม่มีบทเรียน */}
            {isExpanded && sortedLessons.length === 0 && (
              <div className="p-4 text-center text-gray-500 text-sm">
                ยังไม่มีบทเรียนใน Section นี้
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
