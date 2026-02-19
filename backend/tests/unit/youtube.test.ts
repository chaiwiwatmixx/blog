// ทดสอบฟังก์ชัน extractYouTubeId สำหรับดึง video ID จาก YouTube URL
import { extractYouTubeId } from '../../src/utils/youtube';

describe('extractYouTubeId', () => {
  // ทดสอบรูปแบบ URL มาตรฐาน
  it('ดึง ID จาก URL รูปแบบ watch?v=', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('ดึง ID จาก URL รูปแบบ youtu.be/short', () => {
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('ดึง ID จาก URL รูปแบบ embed', () => {
    expect(extractYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('ดึง ID จาก URL รูปแบบ /v/', () => {
    expect(extractYouTubeId('https://www.youtube.com/v/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('ดึง ID จาก URL รูปแบบ YouTube Shorts', () => {
    expect(extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  // ทดสอบ URL ที่มี query params เพิ่มเติม
  it('ดึง ID จาก URL ที่มี query params เพิ่มเติม', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s')).toBe('dQw4w9WgXcQ');
  });

  // ทดสอบ video ID ที่มีขีดกลาง
  it('ดึง ID ที่มีขีดกลาง', () => {
    expect(extractYouTubeId('https://youtu.be/abc-def_123')).toBe('abc-def_123');
  });

  // ทดสอบ URL ที่ไม่ใช่ YouTube
  it('คืนค่า null สำหรับ URL ที่ไม่ใช่ YouTube', () => {
    expect(extractYouTubeId('https://vimeo.com/123456789')).toBeNull();
  });

  it('คืนค่า null สำหรับ string ว่าง', () => {
    expect(extractYouTubeId('')).toBeNull();
  });

  it('คืนค่า null สำหรับ URL ทั่วไป', () => {
    expect(extractYouTubeId('https://example.com')).toBeNull();
  });

  it('คืนค่า null สำหรับ text ที่ไม่ใช่ URL', () => {
    expect(extractYouTubeId('not a url at all')).toBeNull();
  });

  // ทดสอบ case sensitivity
  it('ดึง ID จาก URL ที่มี uppercase domain', () => {
    expect(extractYouTubeId('https://www.YouTube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });
});
