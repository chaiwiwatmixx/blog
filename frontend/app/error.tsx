'use client';

import { useEffect } from 'react';
import Button from '@/components/ui/Button';

/**
 * Error Boundary Component
 * จับ error ที่เกิดขึ้นในส่วนของ app และแสดงหน้า error แทน
 */
interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  // Log error ไปที่ error reporting service (ในอนาคต)
  useEffect(() => {
    // TODO: ส่ง error ไปยัง logging service เช่น Sentry
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        {/* ไอคอน Error */}
        <div className="mb-6">
          <svg
            className="mx-auto h-24 w-24 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        
        {/* ข้อความหลัก */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          เกิดข้อผิดพลาด
        </h1>
        
        {/* คำอธิบาย */}
        <p className="text-gray-600 mb-8">
          ขออภัย เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง
          หากปัญหายังคงอยู่ กรุณาติดต่อผู้ดูแลระบบ
        </p>
        
        {/* แสดง error digest ถ้ามี (สำหรับ debugging) */}
        {error.digest && (
          <p className="text-xs text-gray-400 mb-4 font-mono">
            Error ID: {error.digest}
          </p>
        )}
        
        {/* ปุ่มลองใหม่ */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button 
            variant="primary" 
            size="lg"
            onClick={reset}
          >
            ลองใหม่
          </Button>
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => window.location.href = '/'}
          >
            กลับหน้าแรก
          </Button>
        </div>
      </div>
    </div>
  );
}
