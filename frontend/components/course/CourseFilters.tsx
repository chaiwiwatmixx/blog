'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CourseLevel } from '@/types';
import { cn } from '@/lib/utils';

// อินเตอร์เฟซสำหรับ props ของ CourseFilters
interface CourseFiltersProps {
  className?: string;
}

// ตัวเลือกระดับความยาก
const levelOptions: { value: CourseLevel | ''; label: string }[] = [
  { value: '', label: 'ทุกระดับ' },
  { value: 'BEGINNER', label: 'เริ่มต้น' },
  { value: 'INTERMEDIATE', label: 'ปานกลาง' },
  { value: 'ADVANCED', label: 'ขั้นสูง' },
];

/**
 * คอมโพเนนต์ CourseFilters สำหรับกรองคอร์ส (Client Component)
 * - search input (debounce)
 * - level filter dropdown
 * - free/paid toggle
 * เปลี่ยน filter → อัปเดต URL searchParams → page re-render
 */
export default function CourseFilters({ className }: CourseFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // อ่านค่าเริ่มต้นจาก URL
  const initialQuery = searchParams.get('q') || '';
  const initialLevel = (searchParams.get('level') as CourseLevel) || '';
  const initialFree = searchParams.get('free') === 'true';

  // State สำหรับ filter
  const [query, setQuery] = useState(initialQuery);
  const [level, setLevel] = useState<CourseLevel | ''>(initialLevel);
  const [freeOnly, setFreeOnly] = useState(initialFree);

  // อัปเดต URL เมื่อ filter เปลี่ยน
  const updateURL = useCallback(
    (newQuery: string, newLevel: CourseLevel | '', newFree: boolean) => {
      const params = new URLSearchParams();
      
      if (newQuery.trim()) {
        params.set('q', newQuery.trim());
      }
      if (newLevel) {
        params.set('level', newLevel);
      }
      if (newFree) {
        params.set('free', 'true');
      }
      // รีเซ็ต page เมื่อ filter เปลี่ยน
      params.delete('page');

      const queryString = params.toString();
      router.push(`/courses${queryString ? `?${queryString}` : ''}`);
    },
    [router]
  );

  // Debounce สำหรับ search input
  useEffect(() => {
    const timer = setTimeout(() => {
      updateURL(query, level, freeOnly);
    }, 300); // debounce 300ms

    return () => clearTimeout(timer);
  }, [query, level, freeOnly, updateURL]);

  // Handler สำหรับ level change
  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLevel(e.target.value as CourseLevel | '');
  };

  // Handler สำหรับ free toggle
  const handleFreeToggle = () => {
    setFreeOnly(!freeOnly);
  };

  // Handler สำหรับ clear filters
  const handleClearFilters = () => {
    setQuery('');
    setLevel('');
    setFreeOnly(false);
    router.push('/courses');
  };

  // ตรวจสอบว่ามี filter ที่ใช้งานอยู่หรือไม่
  const hasActiveFilters = query || level || freeOnly;

  return (
    <div className={cn('bg-white rounded-lg shadow-sm border border-gray-100 p-4', className)}>
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1 relative">
          <svg
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาคอร์ส..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
          />
        </div>

        {/* Level Dropdown */}
        <div className="sm:w-40">
          <select
            value={level}
            onChange={handleLevelChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm bg-white"
          >
            {levelOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Free Toggle */}
        <button
          onClick={handleFreeToggle}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium border transition-colors',
            freeOnly
              ? 'bg-green-100 border-green-500 text-green-700'
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
          )}
        >
          <span className="flex items-center gap-2">
            <svg
              className={cn('w-4 h-4', freeOnly ? 'text-green-600' : 'text-gray-400')}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            คอร์สฟรี
          </span>
        </button>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
          >
            ล้าง
          </button>
        )}
      </div>
    </div>
  );
}
