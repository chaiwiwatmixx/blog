'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Menu, X } from 'lucide-react';

// อินเตอร์เฟซสำหรับ props ของ Header
interface HeaderProps {
  categories?: { name: string; slug: string }[];
}

/**
 * คอมโพเนนต์ Header สำหรับหน้าเว็บสาธารณะ
 * แสดงโลโก้, การนำทางหลัก, และกล่องค้นหา
 */
export default function Header({ categories = [] }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // รายการเมนูหลัก
  const mainNavItems = [
    { name: 'หน้าแรก', href: '/' },
    { name: 'ข่าวทั้งหมด', href: '/news' },
  ];

  // ฟังก์ชันจัดการการค้นหา
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      {/* แถบบนสุด: โลโก้, ค้นหา, เมนู */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* โลโก้ */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary-600">
              TechNews
            </span>
          </Link>

          {/* แถบค้นหา - แสดงบน Desktop */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center flex-1 max-w-md mx-8"
          >
            <div className="relative w-full">
              <input
                type="text"
                placeholder="ค้นหาข่าว..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </form>

          {/* ปุ่มเปิดเมนูบน Mobile */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            aria-label={isMenuOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700" />
            )}
          </button>

          {/* เมนู Desktop */}
          <nav className="hidden md:flex items-center space-x-6">
            {mainNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* เมนูหมวดหมู่ - แสดงบน Desktop */}
        {categories.length > 0 && (
          <div className="hidden md:flex items-center space-x-1 py-2 border-t border-gray-100 overflow-x-auto">
            <span className="text-sm text-gray-500 mr-2">หมวดหมู่:</span>
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="px-3 py-1 text-sm text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors whitespace-nowrap"
              >
                {category.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* เมนู Mobile */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          {/* ค้นหาบน Mobile */}
          <form onSubmit={handleSearch} className="p-4 border-b border-gray-100">
            <div className="relative">
              <input
                type="text"
                placeholder="ค้นหาข่าว..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </form>

          {/* ลิงก์นำทางบน Mobile */}
          <nav className="p-4 space-y-2">
            {mainNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="block py-2 text-gray-700 hover:text-primary-600 font-medium"
              >
                {item.name}
              </Link>
            ))}

            {/* หมวดหมู่บน Mobile */}
            {categories.length > 0 && (
              <>
                <div className="pt-2 mt-2 border-t border-gray-100">
                  <span className="text-sm text-gray-500">หมวดหมู่</span>
                </div>
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/category/${category.slug}`}
                    onClick={() => setIsMenuOpen(false)}
                    className="block py-2 pl-4 text-gray-600 hover:text-primary-600"
                  >
                    {category.name}
                  </Link>
                ))}
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
