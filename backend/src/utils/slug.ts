// แปลงข้อความให้เป็น slug รูปแบบ kebab-case สำหรับใช้เป็น URL
const NON_ALPHANUMERIC_REGEX = /[^a-z0-9]+/gi;

export const slugify = (text: string): string => {
  // ลดรูปตัวอักษรและแทนที่อักขระที่ไม่ใช่ a-z0-9 ด้วยขีดกลาง
  const normalized = text
    .toLowerCase()
    .trim()
    .replace(NON_ALPHANUMERIC_REGEX, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'untitled';
};
