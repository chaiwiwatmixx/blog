'use client';

/**
 * Admin Layout Component
 * Layout หลักสำหรับ Admin Panel พร้อม auth check
 */

import { useState, useEffect, useRef, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getCurrentAdmin, createInitialAuthState, AuthState } from '@/lib/auth';
import { ROUTES } from '@/lib/constants';
import Sidebar from '@/components/admin/Sidebar';
import Header from '@/components/admin/Header';

/**
 * Props สำหรับ AdminLayout
 */
interface AdminLayoutProps {
  children: ReactNode;
}

/**
 * Admin Layout Component
 * ตรวจสอบ authentication และแสดง sidebar + header
 */
export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Auth state
  const [authState, setAuthState] = useState<AuthState>(createInitialAuthState);

  // Sidebar state (สำหรับ mobile)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // ใช้ ref เพื่อติดตามว่า authenticate แล้วหรือยัง
  // ป้องกันการเรียก checkAuth ซ้ำทุกครั้งที่เปลี่ยนหน้า
  const isAuthenticatedRef = useRef(false);

  // ตรวจสอบ authentication เมื่อโหลดหน้า
  useEffect(() => {
    // ข้าม auth check ถ้าเป็นหน้า login
    if (pathname === ROUTES.ADMIN.LOGIN) {
      // reset auth state เมื่อกลับมาที่หน้า login
      isAuthenticatedRef.current = false;
      setAuthState({
        admin: null,
        isLoading: false,
        isAuthenticated: false,
      });
      return;
    }

    // ถ้า authenticate แล้วในครั้งก่อน ไม่ต้องตรวจสอบซ้ำ
    // session expiry จะถูกจัดการโดย 401 interceptor ใน api.ts
    if (isAuthenticatedRef.current) {
      return;
    }

    // ตั้ง loading ระหว่างตรวจสอบ auth
    setAuthState(prev => ({ ...prev, isLoading: true }));

    // ตรวจสอบ authentication
    const checkAuth = async () => {
      const admin = await getCurrentAdmin();

      if (admin) {
        isAuthenticatedRef.current = true;
        setAuthState({
          admin,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        // ไม่ได้ login - redirect ไปหน้า login
        router.replace(ROUTES.ADMIN.LOGIN);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // แสดง loading ขณะตรวจสอบ auth
  if (authState.isLoading && pathname !== ROUTES.ADMIN.LOGIN) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  // หน้า login - ไม่ต้องแสดง sidebar/header
  if (pathname === ROUTES.ADMIN.LOGIN) {
    return <>{children}</>;
  }

  // หน้าอื่นๆ - แสดง sidebar + header
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main content area */}
      <div className="lg:ml-64">
        {/* Header */}
        <Header
          admin={authState.admin}
          onMenuToggle={() => setIsSidebarOpen(true)}
        />

        {/* Page content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
