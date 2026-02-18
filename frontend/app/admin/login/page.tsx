'use client';

/**
 * Admin Login Page
 * หน้าล็อกอินสำหรับ Admin
 */

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login, LoginResult } from '@/lib/auth';
import { ROUTES } from '@/lib/constants';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card, { CardHeader, CardContent, CardFooter } from '@/components/ui/Card';

/**
 * Login Page Component
 * แสดงฟอร์ม login สำหรับ admin
 */
export default function LoginPage() {
  const router = useRouter();

  // State สำหรับฟอร์ม
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * จัดการการ submit ฟอร์ม
   */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result: LoginResult = await login({ email, password });

      if (result.success) {
        // Login สำเร็จ - redirect ไป dashboard
        router.push(ROUTES.ADMIN.DASHBOARD);
      } else {
        // Login ล้มเหลว - แสดง error message
        setError(result.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      }
    } catch {
      setError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md">
        {/* Logo และ Title */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl font-bold text-primary-600">
              TechNews
            </h1>
          </Link>
          <p className="mt-2 text-gray-600">
            Admin Panel
          </p>
        </div>

        {/* Login Card */}
        <Card variant="elevated">
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900">
              เข้าสู่ระบบ
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              กรอกอีเมลและรหัสผ่านเพื่อเข้าสู่ระบบ
            </p>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent>
              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">
                    {error}
                  </p>
                </div>
              )}

              {/* Email Input */}
              <div className="mb-4">
                <Input
                  id="email"
                  type="email"
                  label="อีเมล"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>

              {/* Password Input */}
              <div className="mb-4">
                <Input
                  id="password"
                  type="password"
                  label="รหัสผ่าน"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>
            </CardContent>

            <CardFooter>
              <Button
                type="submit"
                className="w-full"
                size="lg"
                isLoading={isLoading}
                disabled={isLoading}
              >
                {isLoading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Back to site link */}
        <p className="mt-6 text-center text-sm text-gray-500">
          <Link
            href="/"
            className="text-primary-600 hover:text-primary-700 hover:underline"
          >
            ← กลับหน้าหลัก
          </Link>
        </p>
      </div>
    </div>
  );
}
