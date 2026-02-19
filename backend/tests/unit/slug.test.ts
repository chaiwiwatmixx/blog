// ทดสอบฟังก์ชัน slugify สำหรับแปลงข้อความเป็น URL-friendly slug
import { slugify } from '../../src/utils/slug';

describe('slugify', () => {
  // ทดสอบพื้นฐาน: ตัวอักษรภาษาอังกฤษ
  it('แปลงข้อความธรรมดาเป็น slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('แปลงตัวอักษรเป็นตัวพิมพ์เล็กทั้งหมด', () => {
    expect(slugify('UPPERCASE TEXT')).toBe('uppercase-text');
  });

  it('แทนที่ช่องว่างด้วยขีดกลาง', () => {
    expect(slugify('hello world test')).toBe('hello-world-test');
  });

  // ทดสอบอักขระพิเศษ
  it('ลบอักขระพิเศษออก', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
  });

  it('ลบเครื่องหมายวรรคตอนออก', () => {
    expect(slugify("it's a test")).toBe('it-s-a-test');
  });

  it('รวมขีดกลางที่ซ้ำกัน', () => {
    expect(slugify('hello---world')).toBe('hello-world');
  });

  it('ลบขีดกลางที่อยู่หน้าและหลังออก', () => {
    expect(slugify('  hello world  ')).toBe('hello-world');
  });

  // ทดสอบตัวเลข
  it('รักษาตัวเลขไว้', () => {
    expect(slugify('article 123')).toBe('article-123');
  });

  it('ทำงานกับตัวเลขล้วน', () => {
    expect(slugify('12345')).toBe('12345');
  });

  // ทดสอบ edge cases
  it('คืนค่า untitled สำหรับ string ว่าง', () => {
    expect(slugify('')).toBe('untitled');
  });

  it('คืนค่า untitled สำหรับ string ที่มีแต่ space', () => {
    expect(slugify('   ')).toBe('untitled');
  });

  it('คืนค่า untitled สำหรับ string ที่มีแต่อักขระพิเศษ', () => {
    expect(slugify('!@#$%^')).toBe('untitled');
  });

  it('ทำงานกับ slug ที่ถูกต้องแล้ว', () => {
    expect(slugify('already-a-slug')).toBe('already-a-slug');
  });

  it('ทำงานกับ URL ที่ซับซ้อน', () => {
    expect(slugify('Top 10 Tech Trends for 2024!')).toBe('top-10-tech-trends-for-2024');
  });
});
