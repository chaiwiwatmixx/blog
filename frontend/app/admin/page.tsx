'use client';

/**
 * Admin Dashboard Page
 * หน้า Dashboard หลักสำหรับ Admin Panel
 * แสดงสถิติและบทความล่าสุด
 */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { API_ENDPOINTS, ROUTES } from '@/lib/constants';
import Card, { CardHeader, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import type { Article, Category, Tag, ApiResponse } from '@/types';

/**
 * ข้อมูลสถิติสำหรับ Dashboard
 */
interface DashboardStats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalViews: number;
  totalCategories: number;
  totalTags: number;
}

/**
 * บทความล่าสุดสำหรับแสดงใน Dashboard
 */
interface RecentArticle {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  views: number;
  createdAt: string;
  category?: Category;
}

/**
 * Stat Card Component
 * การ์ดแสดงสถิติแต่ละรายการ
 */
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Card variant="bordered">
      <CardContent className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Dashboard Page Component
 */
export default function DashboardPage() {
  // State สำหรับสถิติ
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentArticles, setRecentArticles] = useState<RecentArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // โหลดข้อมูลเมื่อ mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // ดึงข้อมูล articles สำหรับคำนวณสถิติ
        const articlesResponse = await api.get<ApiResponse<Article[]>>(
          `${API_ENDPOINTS.ADMIN.ARTICLES}?limit=100`
        );

        // ดึงข้อมูล categories
        const categoriesResponse = await api.get<ApiResponse<Category[]>>(
          API_ENDPOINTS.ADMIN.CATEGORIES
        );

        // ดึงข้อมูล tags
        const tagsResponse = await api.get<ApiResponse<Tag[]>>(
          API_ENDPOINTS.ADMIN.TAGS
        );

        if (articlesResponse.data.success && categoriesResponse.data.success && tagsResponse.data.success) {
          const articles = articlesResponse.data.data;
          const categories = categoriesResponse.data.data;
          const tags = tagsResponse.data.data;

          // คำนวณสถิติ
          const publishedArticles = articles.filter(a => a.published);
          const draftArticles = articles.filter(a => !a.published);
          const totalViews = articles.reduce((sum, a) => sum + a.views, 0);

          setStats({
            totalArticles: articles.length,
            publishedArticles: publishedArticles.length,
            draftArticles: draftArticles.length,
            totalViews,
            totalCategories: categories.length,
            totalTags: tags.length,
          });

          // เรียงลำดับบทความล่าสุด (5 บทความ)
          const sortedArticles = [...articles]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5);

          setRecentArticles(sortedArticles.map(a => ({
            id: a.id,
            title: a.title,
            slug: a.slug,
            published: a.published,
            views: a.views,
            createdAt: a.createdAt,
            category: a.category,
          })));
        }
      } catch (err) {
        setError('ไม่สามารถโหลดข้อมูลได้');
        console.error('Error fetching dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // แสดง loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">แดชบอร์ด</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 skeleton rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  // แสดง error state
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">แดชบอร์ด</h1>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => window.location.reload()}
          >
            ลองใหม่อีกครั้ง
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">แดชบอร์ด</h1>
        <Link href={ROUTES.ADMIN.ARTICLES_NEW}>
          <Button>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            สร้างบทความใหม่
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Articles */}
        <StatCard
          title="บทความทั้งหมด"
          value={stats?.totalArticles || 0}
          color="bg-blue-100 text-blue-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />

        {/* Published Articles */}
        <StatCard
          title="บทความที่เผยแพร่"
          value={stats?.publishedArticles || 0}
          color="bg-green-100 text-green-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />

        {/* Draft Articles */}
        <StatCard
          title="บทความฉบับร่าง"
          value={stats?.draftArticles || 0}
          color="bg-yellow-100 text-yellow-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          }
        />

        {/* Total Views */}
        <StatCard
          title="ยอดเข้าชมทั้งหมด"
          value={stats?.totalViews?.toLocaleString() || '0'}
          color="bg-purple-100 text-purple-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          }
        />

        {/* Categories */}
        <StatCard
          title="หมวดหมู่"
          value={stats?.totalCategories || 0}
          color="bg-orange-100 text-orange-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          }
        />

        {/* Tags */}
        <StatCard
          title="แท็ก"
          value={stats?.totalTags || 0}
          color="bg-pink-100 text-pink-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          }
        />
      </div>

      {/* Recent Articles */}
      <Card variant="bordered">
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">บทความล่าสุด</h2>
            <Link
              href={ROUTES.ADMIN.ARTICLES}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              ดูทั้งหมด →
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentArticles.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              ยังไม่มีบทความ
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-3 font-medium">หัวข้อ</th>
                    <th className="pb-3 font-medium">หมวดหมู่</th>
                    <th className="pb-3 font-medium">สถานะ</th>
                    <th className="pb-3 font-medium text-right">ยอดเข้าชม</th>
                    <th className="pb-3 font-medium text-right">วันที่สร้าง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentArticles.map((article) => (
                    <tr key={article.id} className="hover:bg-gray-50">
                      <td className="py-3">
                        <Link
                          href={`${ROUTES.ADMIN.ARTICLES}/${article.id}/edit`}
                          className="text-gray-900 hover:text-primary-600"
                        >
                          {article.title}
                        </Link>
                      </td>
                      <td className="py-3 text-gray-600">
                        {article.category?.name || '-'}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            article.published
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {article.published ? 'เผยแพร่' : 'ฉบับร่าง'}
                        </span>
                      </td>
                      <td className="py-3 text-right text-gray-600">
                        {article.views.toLocaleString()}
                      </td>
                      <td className="py-3 text-right text-gray-500 text-sm">
                        {new Date(article.createdAt).toLocaleDateString('th-TH')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href={ROUTES.ADMIN.ARTICLES_NEW}>
          <Card variant="bordered" className="hover:border-primary-300 hover:shadow-sm transition cursor-pointer">
            <CardContent className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary-100 text-primary-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">สร้างบทความใหม่</p>
                <p className="text-sm text-gray-500">เขียนบทความใหม่</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href={ROUTES.ADMIN.CATEGORIES}>
          <Card variant="bordered" className="hover:border-primary-300 hover:shadow-sm transition cursor-pointer">
            <CardContent className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">จัดการหมวดหมู่</p>
                <p className="text-sm text-gray-500">เพิ่ม/แก้ไขหมวดหมู่</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href={ROUTES.ADMIN.TAGS}>
          <Card variant="bordered" className="hover:border-primary-300 hover:shadow-sm transition cursor-pointer">
            <CardContent className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-pink-100 text-pink-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">จัดการแท็ก</p>
                <p className="text-sm text-gray-500">เพิ่ม/แก้ไขแท็ก</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
