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

export const sanitizeHtml = (content: string): string => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });
};
