'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

// อินเตอร์เฟซสำหรับ props ของ SearchBox
interface SearchBoxProps {
  initialQuery?: string;
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  autoFocus?: boolean;
}

/**
 * คอมโพเนนต์ SearchBox สำหรับค้นหาบทความ
 * รองรับการใช้งานทั้งใน Header และหน้าค้นหา
 * 
 * หมายเหตุ: ใช้ 'use client' เพราะต้องใช้ useState และ useRouter
 */
export default function SearchBox({
  initialQuery = '',
  placeholder = 'ค้นหาข่าว...',
  size = 'md',
  className = '',
  autoFocus = false,
}: SearchBoxProps) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  // ขนาดของ input
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  // ขนาดของไอคอน
  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  // ฟังก์ชันจัดการการค้นหา
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  // ฟังก์ชันล้างข้อความค้นหา
  const handleClear = () => {
    setQuery('');
  };

  return (
    <form onSubmit={handleSubmit} className={`relative w-full ${className}`}>
      {/* ไอคอนค้นหาด้านซ้าย */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
        <Search className={iconSizes[size]} />
      </div>

      {/* Input ค้นหา */}
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={`
          w-full ${sizeClasses[size]} pl-10 pr-10
          border border-gray-300 rounded-lg
          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
          bg-white text-gray-900 placeholder-gray-400
          transition-all duration-200
        `}
      />

      {/* ปุ่มล้างข้อความ (แสดงเมื่อมีข้อความ) */}
      {query && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="ล้างข้อความ"
        >
          <X className={`${iconSizes[size]} ${size === 'sm' ? 'w-4 h-4' : ''}`} />
        </button>
      )}

      {/* ปุ่มค้นหา (แสดงเฉพาะขนาด lg) */}
      {size === 'lg' && (
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 transition-colors"
        >
          ค้นหา
        </button>
      )}
    </form>
  );
}
