'use client';

import { useEffect } from 'react';
import { api } from '@/lib/api';

// อินเตอร์เฟซสำหรับ props ของ ViewCounter
interface ViewCounterProps {
  slug: string;
}

/**
 * คอมโพเนนต์ ViewCounter สำหรับนับจำนวนการเข้าชมบทความ
 * ใช้ useEffect เพื่อเรียก API increment views เมื่อหน้าโหลด
 * 
 * หมายเหตุ: ใช้ 'use client' เพราะต้องใช้ useEffect และเรียก API จากฝั่ง client
 */
export default function ViewCounter({ slug }: ViewCounterProps) {
  useEffect(() => {
    // ฟังก์ชันเพิ่มจำนวนการเข้าชม
    const incrementViews = async () => {
      try {
        // เรียก API เพื่อเพิ่มจำนวนการเข้าชม
        await api.post(`/public/articles/${slug}/view`);
      } catch {
        // ถ้าเกิดข้อผิดพลาด ไม่ต้องทำอะไร (silent fail)
        // เพราะนี่เป็นการนับจำนวนที่ไม่ส่งผลต่อ UX
      }
    };

    // เรียกฟังก์ชันเมื่อ component mount
    incrementViews();
  }, [slug]); // ทำงานเมื่อ slug เปลี่ยน

  // คอมโพเนนต์นี้ไม่ render อะไร (invisible)
  return null;
}
