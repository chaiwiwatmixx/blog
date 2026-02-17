import React from 'react';
import Header from '@/components/news/Header';
import Footer from '@/components/news/Footer';
import { api } from '@/lib/api';
import { Category } from '@/types';

/**
 * Layout สำหรับหน้าเว็บสาธารณะ (public pages)
 * แสดง Header และ Footer ที่ด้านบนและด้านล่างของทุกหน้า
 * ดึงข้อมูลหมวดหมู่จาก API เพื่อแสดงใน Header และ Footer
 */
async function getCategories(): Promise<Category[]> {
  try {
    // ดึงข้อมูลหมวดหมู่ทั้งหมดจาก API
    const response = await api.get('/public/categories');
    return response.data.data || [];
  } catch {
    // ถ้าเกิดข้อผิดพลาด ให้ return หมวดหมู่เริ่มต้น
    return [];
  }
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ดึงข้อมูลหมวดหมู่สำหรับแสดงใน Header และ Footer
  const categories = await getCategories();

  // แปลงข้อมูล Category เป็นรูปแบบที่ Header และ Footer ต้องการ
  const categoryLinks = categories.map((cat) => ({
    name: cat.name,
    slug: cat.slug,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* แสดง Header ที่ด้านบน */}
      <Header categories={categoryLinks} />

      {/* เนื้อหาหลัก */}
      <main className="flex-1">{children}</main>

      {/* แสดง Footer ที่ด้านล่าง */}
      <Footer categories={categoryLinks} />
    </div>
  );
}
