'use client';

import Link from 'next/link';
import Button from '@/components/ui/Button';

/**
 * หน้า 404 Not Found
 * แสดงเมื่อผู้ใช้เข้าถึงหน้าที่ไม่มีอยู่
 */
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        {/* ไอคอน 404 */}
        <div className="mb-8">
          <span className="text-9xl font-bold text-gray-200">404</span>
        </div>
        
        {/* ข้อความหลัก */}
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          ไม่พบหน้าที่คุณต้องการ
        </h1>
        
        {/* คำอธิบาย */}
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          หน้าที่คุณกำลังมองหาอาจถูกย้าย ลบ หรือไม่มีอยู่
          กรุณาตรวจสอบ URL หรือกลับไปที่หน้าแรก
        </p>
        
        {/* ปุ่มกลับหน้าแรก */}
        <Link href="/">
          <Button variant="primary" size="lg">
            กลับไปหน้าแรก
          </Button>
        </Link>
        
        {/* ลิงก์เพิ่มเติม */}
        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
          <Link 
            href="/news" 
            className="text-primary-600 hover:text-primary-700 hover:underline"
          >
            ดูข่าวทั้งหมด
          </Link>
          <span className="text-gray-300">|</span>
          <Link 
            href="/search" 
            className="text-primary-600 hover:text-primary-700 hover:underline"
          >
            ค้นหาบทความ
          </Link>
        </div>
      </div>
    </div>
  );
}
