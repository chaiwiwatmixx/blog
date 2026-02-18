/**
 * Auth Helper Functions
 * ฟังก์ชันช่วยเหลือสำหรับระบบ Authentication ของ Admin
 */

import { api } from './api';
import { API_ENDPOINTS, ROUTES } from './constants';
import type { Admin, LoginInput, ApiResponse, ApiError } from '@/types';

/**
 * ผลลัพธ์จากการ login
 */
export interface LoginResult {
  success: boolean;
  admin?: Admin;
  error?: string;
}

/**
 * ทำการ login admin
 * @param input - email และ password
 * @returns ผลลัพธ์การ login พร้อมข้อมูล admin ถ้าสำเร็จ
 */
export async function login(input: LoginInput): Promise<LoginResult> {
  try {
    // POST /auth/login → backend ส่งคืน { success: true, data: { admin: Admin } }
    const response = await api.post<ApiResponse<{ admin: Admin }>>(
      API_ENDPOINTS.AUTH.LOGIN,
      input
    );

    if (response.data.success) {
      return {
        success: true,
        admin: response.data.data.admin,
      };
    }

    return {
      success: false,
      error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ',
    };
  } catch (error) {
    // จัดการ error จาก API
    const apiError = error as { response?: { data?: ApiError } };
    if (apiError.response?.data?.error) {
      return {
        success: false,
        error: apiError.response.data.error.message,
      };
    }

    return {
      success: false,
      error: 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้',
    };
  }
}

/**
 * ทำการ logout admin
 * ลบ JWT cookie และ redirect ไปหน้า login
 */
export async function logout(): Promise<void> {
  try {
    await api.post(API_ENDPOINTS.AUTH.LOGOUT);
  } catch {
    // ไม่ต้องสนใจ error เพราะจะ redirect ไป login อยู่แล้ว
  } finally {
    // Redirect ไปหน้า login
    if (typeof window !== 'undefined') {
      window.location.href = ROUTES.ADMIN.LOGIN;
    }
  }
}

/**
 * ดึงข้อมูล admin ปัจจุบัน
 * @returns ข้อมูล admin ถ้ายัง login อยู่ หรือ null ถ้าหมดอายุแล้ว
 */
export async function getCurrentAdmin(): Promise<Admin | null> {
  try {
    // GET /auth/me → backend ส่งคืน { success: true, data: Admin } (ไม่ใช่ { data: { admin: Admin } })
    const response = await api.get<ApiResponse<Admin>>(
      API_ENDPOINTS.AUTH.ME
    );

    if (response.data.success) {
      // data คือ Admin object โดยตรง ไม่ต้องเข้าถึง .admin
      return response.data.data;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * ตรวจสอบว่า admin login อยู่หรือไม่
 * ใช้สำหรับ client-side auth check
 * @returns true ถ้า login อยู่
 */
export async function isAuthenticated(): Promise<boolean> {
  const admin = await getCurrentAdmin();
  return admin !== null;
}

/**
 * Auth state สำหรับใช้ใน React components
 */
export interface AuthState {
  admin: Admin | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

/**
 * สร้าง initial auth state
 */
export function createInitialAuthState(): AuthState {
  return {
    admin: null,
    isLoading: true,
    isAuthenticated: false,
  };
}
