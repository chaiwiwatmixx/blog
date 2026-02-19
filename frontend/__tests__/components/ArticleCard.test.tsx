// ทดสอบ ArticleCard component - render และ interaction tests
import React from 'react';
import { render, screen } from '@testing-library/react';
import ArticleCard from '@/components/news/ArticleCard';
import type { Article } from '@/types';

// Mock next/link เพื่อหลีกเลี่ยง Next.js router dependency
jest.mock('next/link', () => {
  const MockLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>
      {children}
    </a>
  );
  MockLink.displayName = 'MockLink';
  return MockLink;
});

// Mock OptimizedImage component เพื่อหลีกเลี่ยง next/image dependency
jest.mock('@/components/ui/OptimizedImage', () => {
  const MockOptimizedImage = ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={src} />
  );
  MockOptimizedImage.displayName = 'MockOptimizedImage';
  // ต้องมี __esModule: true เพื่อให้ Jest resolve default export ได้ถูกต้อง
  return {
    __esModule: true,
    default: MockOptimizedImage,
    IMAGE_SIZES: { CARD: '(max-width: 768px) 100vw, 384px' },
  };
});

// Mock lib/utils
jest.mock('@/lib/utils', () => ({
  formatDateShort: jest.fn((date: string) => new Date(date).toLocaleDateString('th-TH')),
  truncate: jest.fn((text: string, length: number) =>
    text.length > length ? `${text.substring(0, length)}...` : text,
  ),
}));

// ข้อมูลบทความจำลองสำหรับ test
const mockArticle: Article = {
  id: 'article-id-001',
  title: 'บทความทดสอบ',
  slug: 'test-article',
  excerpt: 'นี่คือบทความทดสอบสำหรับ unit test',
  content: '<p>เนื้อหาบทความ</p>',
  imageUrl: 'https://example.com/image.jpg',
  videoUrl: null,
  published: true,
  publishedAt: '2024-01-15T00:00:00.000Z',
  views: 1250,
  categoryId: 'cat-id-001',
  category: { id: 'cat-id-001', name: 'เทคโนโลยี', slug: 'technology', description: null, createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
  authorId: 'admin-id-001',
  tags: [
    { id: 'tag-id-001', name: 'JavaScript', slug: 'javascript', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
    { id: 'tag-id-002', name: 'TypeScript', slug: 'typescript', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
  ],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-15T00:00:00.000Z',
};

describe('ArticleCard', () => {
  // ===== การแสดงผลพื้นฐาน =====
  describe('การแสดงผลพื้นฐาน', () => {
    it('แสดงชื่อบทความ', () => {
      render(<ArticleCard article={mockArticle} />);

      expect(screen.getByText('บทความทดสอบ')).toBeInTheDocument();
    });

    it('แสดง excerpt ของบทความ', () => {
      render(<ArticleCard article={mockArticle} />);

      // truncate mock คืนค่า text เดิมถ้าสั้นกว่า limit
      expect(screen.getByText('นี่คือบทความทดสอบสำหรับ unit test')).toBeInTheDocument();
    });

    it('แสดง link ไปยังหน้าบทความ', () => {
      render(<ArticleCard article={mockArticle} />);

      // ต้องมี link ที่ชี้ไปยัง /news/test-article
      const links = screen.getAllByRole('link');
      const articleLinks = links.filter(link => link.getAttribute('href') === '/news/test-article');
      expect(articleLinks.length).toBeGreaterThan(0);
    });

    it('แสดง category ของบทความ', () => {
      render(<ArticleCard article={mockArticle} />);

      expect(screen.getByText('เทคโนโลยี')).toBeInTheDocument();
    });

    it('แสดง link ไปยังหน้า category', () => {
      render(<ArticleCard article={mockArticle} />);

      const categoryLink = screen.getByRole('link', { name: 'เทคโนโลยี' });
      expect(categoryLink).toHaveAttribute('href', '/category/technology');
    });

    it('แสดงจำนวน views', () => {
      render(<ArticleCard article={mockArticle} />);

      // 1250 formatted เป็น Thai locale
      expect(screen.getByText(/1,250|1250/)).toBeInTheDocument();
    });
  });

  // ===== Tags =====
  describe('Tags', () => {
    it('แสดง tags ของบทความ (variant default)', () => {
      render(<ArticleCard article={mockArticle} />);

      expect(screen.getByText('#JavaScript')).toBeInTheDocument();
      expect(screen.getByText('#TypeScript')).toBeInTheDocument();
    });

    it('ไม่แสดง tags ใน variant compact', () => {
      render(<ArticleCard article={mockArticle} variant="compact" />);

      expect(screen.queryByText('#JavaScript')).not.toBeInTheDocument();
    });

    it('แสดง +N เมื่อมี tags มากกว่า 3', () => {
      const articleWithManyTags: Article = {
        ...mockArticle,
        tags: [
          { id: 'tag-1', name: 'JS', slug: 'js', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
          { id: 'tag-2', name: 'TS', slug: 'ts', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
          { id: 'tag-3', name: 'React', slug: 'react', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
          { id: 'tag-4', name: 'Next', slug: 'next', createdAt: '2024-01-01T00:00:00.000Z', updatedAt: '2024-01-01T00:00:00.000Z' },
        ],
      };

      render(<ArticleCard article={articleWithManyTags} />);

      expect(screen.getByText('+1')).toBeInTheDocument();
    });
  });

  // ===== Variants =====
  describe('Variants', () => {
    it('render ได้ใน variant default', () => {
      const { container } = render(<ArticleCard article={mockArticle} variant="default" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('render ได้ใน variant horizontal', () => {
      const { container } = render(<ArticleCard article={mockArticle} variant="horizontal" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('render ได้ใน variant compact', () => {
      const { container } = render(<ArticleCard article={mockArticle} variant="compact" />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('ไม่แสดง excerpt ใน compact variant', () => {
      render(<ArticleCard article={mockArticle} variant="compact" />);

      // compact variant ซ่อน excerpt ด้วย CSS class 'hidden'
      const excerpt = screen.queryByText('นี่คือบทความทดสอบสำหรับ unit test');
      // excerpt element อาจยังอยู่ใน DOM แต่มี class hidden
      if (excerpt) {
        expect(excerpt).toHaveClass('hidden');
      }
    });
  });

  // ===== บทความที่ไม่มี category =====
  describe('บทความที่ไม่มีข้อมูลบางส่วน', () => {
    it('render ได้เมื่อ article ไม่มี category', () => {
      const articleWithoutCategory: Article = {
        ...mockArticle,
        category: undefined,
      };

      render(<ArticleCard article={articleWithoutCategory} />);

      expect(screen.getByText('บทความทดสอบ')).toBeInTheDocument();
      // ต้องไม่แสดง category link
      expect(screen.queryByText('เทคโนโลยี')).not.toBeInTheDocument();
    });

    it('render ได้เมื่อ article ไม่มี tags', () => {
      const articleWithoutTags: Article = {
        ...mockArticle,
        tags: [],
      };

      render(<ArticleCard article={articleWithoutTags} />);

      expect(screen.getByText('บทความทดสอบ')).toBeInTheDocument();
    });

    it('ใช้ placeholder image เมื่อไม่มี imageUrl', () => {
      const articleWithoutImage: Article = {
        ...mockArticle,
        imageUrl: null,
      };

      render(<ArticleCard article={articleWithoutImage} />);

      // component ต้องยัง render ได้
      expect(screen.getByText('บทความทดสอบ')).toBeInTheDocument();
    });
  });
});
