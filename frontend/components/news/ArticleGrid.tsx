import React from 'react';
import { Article } from '@/types';
import ArticleCard from './ArticleCard';
import { FileText } from 'lucide-react';

// อินเตอร์เฟซสำหรับ props ของ ArticleGrid
interface ArticleGridProps {
  articles: Article[];
  columns?: 1 | 2 | 3 | 4;
  variant?: 'default' | 'horizontal' | 'compact';
  emptyMessage?: string;
  showEmptyState?: boolean;
}

/**
 * คอมโพเนนต์ ArticleGrid สำหรับแสดงบทความในรูปแบบตาราง (grid)
 * รองรับการกำหนดจำนวนคอลัมน์และรูปแบบการแสดงผล
 */
export default function ArticleGrid({
  articles,
  columns = 3,
  variant = 'default',
  emptyMessage = 'ไม่พบบทความ',
  showEmptyState = true,
}: ArticleGridProps) {
  // กำหนดจำนวนคอลัมน์ตาม breakpoints
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  // ถ้าไม่มีบทความ แสดง empty state
  if (articles.length === 0 && showEmptyState) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{emptyMessage}</h3>
        <p className="text-sm text-gray-500">
          ลองค้นหาด้วยคำอื่น หรือกลับไปที่หน้าแรก
        </p>
      </div>
    );
  }

  // ถ้าไม่มีบทความและไม่ต้องการแสดง empty state
  if (articles.length === 0 && !showEmptyState) {
    return null;
  }

  return (
    <div className={`grid ${columnClasses[columns]} gap-6`}>
      {articles.map((article) => (
        <ArticleCard
          key={article.id}
          article={article}
          variant={variant}
        />
      ))}
    </div>
  );
}
