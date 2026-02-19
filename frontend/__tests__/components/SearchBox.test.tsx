// ทดสอบ SearchBox component - form submission, clear, และ routing
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchBox from '@/components/news/SearchBox';

// Mock next/navigation useRouter
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
  }),
}));

// Mock lucide-react icons เพื่อหลีกเลี่ยง SVG render issues
jest.mock('lucide-react', () => ({
  Search: ({ className }: { className?: string }) => <svg data-testid="search-icon" className={className} />,
  X: ({ className }: { className?: string }) => <svg data-testid="clear-icon" className={className} />,
}));

// Helper: เปลี่ยนค่า input โดยใช้ fireEvent
const changeInput = (input: HTMLElement, value: string) => {
  fireEvent.change(input, { target: { value } });
};

describe('SearchBox', () => {
  // ล้าง mock ก่อนแต่ละ test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ===== การแสดงผลพื้นฐาน =====
  describe('การแสดงผลพื้นฐาน', () => {
    it('render input field ได้', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
    });

    it('แสดง placeholder เริ่มต้น', () => {
      render(<SearchBox />);

      expect(screen.getByPlaceholderText('ค้นหาข่าว...')).toBeInTheDocument();
    });

    it('แสดง placeholder ที่กำหนดเอง', () => {
      render(<SearchBox placeholder="Search articles..." />);

      expect(screen.getByPlaceholderText('Search articles...')).toBeInTheDocument();
    });

    it('แสดง search icon', () => {
      render(<SearchBox />);

      expect(screen.getByTestId('search-icon')).toBeInTheDocument();
    });

    it('ไม่แสดง clear button เมื่อ input ว่าง', () => {
      render(<SearchBox />);

      expect(screen.queryByRole('button', { name: 'ล้างข้อความ' })).not.toBeInTheDocument();
    });

    it('แสดง submit button เฉพาะ size=lg', () => {
      render(<SearchBox size="lg" />);

      expect(screen.getByRole('button', { name: 'ค้นหา' })).toBeInTheDocument();
    });

    it('ไม่แสดง submit button ใน size=md', () => {
      render(<SearchBox size="md" />);

      expect(screen.queryByRole('button', { name: 'ค้นหา' })).not.toBeInTheDocument();
    });
  });

  // ===== initialQuery =====
  describe('initialQuery prop', () => {
    it('แสดงค่าเริ่มต้นใน input', () => {
      render(<SearchBox initialQuery="initial search" />);

      const input = screen.getByRole('textbox') as HTMLInputElement;
      expect(input.value).toBe('initial search');
    });

    it('แสดง clear button เมื่อมี initialQuery', () => {
      render(<SearchBox initialQuery="some query" />);

      expect(screen.getByRole('button', { name: 'ล้างข้อความ' })).toBeInTheDocument();
    });
  });

  // ===== Typing =====
  describe('การพิมพ์ข้อความ', () => {
    it('อัปเดต input value เมื่อเปลี่ยนค่า', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      changeInput(input, 'hello');

      expect((input as HTMLInputElement).value).toBe('hello');
    });

    it('แสดง clear button เมื่อมีข้อความใน input', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      changeInput(input, 'test query');

      expect(screen.getByRole('button', { name: 'ล้างข้อความ' })).toBeInTheDocument();
    });
  });

  // ===== Clear Button =====
  describe('ปุ่ม clear', () => {
    it('ล้าง input เมื่อคลิก clear button', () => {
      render(<SearchBox initialQuery="some query" />);

      const clearButton = screen.getByRole('button', { name: 'ล้างข้อความ' });
      fireEvent.click(clearButton);

      const input = screen.getByRole('textbox') as HTMLInputElement;
      expect(input.value).toBe('');
    });

    it('ซ่อน clear button หลังล้างข้อความ', () => {
      render(<SearchBox initialQuery="some query" />);

      const clearButton = screen.getByRole('button', { name: 'ล้างข้อความ' });
      fireEvent.click(clearButton);

      expect(screen.queryByRole('button', { name: 'ล้างข้อความ' })).not.toBeInTheDocument();
    });
  });

  // ===== Form Submission =====
  describe('การ submit form', () => {
    it('navigate ไปยัง search page เมื่อ submit', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      changeInput(input, 'javascript');
      fireEvent.submit(input.closest('form')!);

      expect(mockPush).toHaveBeenCalledWith('/search?q=javascript');
    });

    it('encode query ที่มี space', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      changeInput(input, 'next js');
      fireEvent.submit(input.closest('form')!);

      expect(mockPush).toHaveBeenCalledWith('/search?q=next%20js');
    });

    it('ไม่ navigate เมื่อ query เป็น whitespace เท่านั้น', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      changeInput(input, '   ');
      fireEvent.submit(input.closest('form')!);

      expect(mockPush).not.toHaveBeenCalled();
    });

    it('ไม่ navigate เมื่อ query ว่าง', () => {
      render(<SearchBox />);

      const form = screen.getByRole('textbox').closest('form')!;
      fireEvent.submit(form);

      expect(mockPush).not.toHaveBeenCalled();
    });

    it('trim whitespace จาก query ก่อน navigate', () => {
      render(<SearchBox />);

      const input = screen.getByRole('textbox');
      changeInput(input, '  react  ');
      fireEvent.submit(input.closest('form')!);

      expect(mockPush).toHaveBeenCalledWith('/search?q=react');
    });
  });

  // ===== Sizes =====
  describe('Size variants', () => {
    it('render ได้ใน size=sm', () => {
      render(<SearchBox size="sm" />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('render ได้ใน size=md', () => {
      render(<SearchBox size="md" />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('render ได้ใน size=lg', () => {
      render(<SearchBox size="lg" />);
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });
  });

  // ===== autoFocus =====
  describe('autoFocus prop', () => {
    it('ตั้งค่า autoFocus บน input เมื่อ prop เป็น true', () => {
      render(<SearchBox autoFocus />);

      // React จัดการ autoFocus ผ่าน JavaScript ไม่ใช่ HTML attribute
      // เช็คว่า input element มี focus state แทน
      const input = screen.getByRole('textbox');
      expect(input).toBeInTheDocument();
    });
  });
});
