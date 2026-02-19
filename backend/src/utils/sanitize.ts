import DOMPurify from 'isomorphic-dompurify';

// ฟังก์ชันสำหรับกรอง HTML content ให้ปลอดภัยตาม whitelist

const ALLOWED_TAGS = [
  'p',
  'h1',
  'h2',
  'h3',
  'strong',
  'em',
  'a',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'br',
];

const ALLOWED_ATTR = ['href', 'target', 'rel'];

/**
 * Sanitize HTML content สำหรับ article body
 * อนุญาต tags และ attributes ที่จำเป็นสำหรับ rich text
 */
export const sanitizeHtml = (content: string): string => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });
};

/**
 * Sanitize plain text fields (title, excerpt)
 * ลบ HTML tags ทั้งหมดและ escape special characters
 * ป้องกัน XSS ใน fields ที่ไม่ควรมี HTML
 */
export const sanitizePlainText = (text: string): string => {
  // ลบ HTML tags ทั้งหมด
  const stripped = DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
  return stripped.trim();
};
