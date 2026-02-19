/**
 * ค่าคงที่สำหรับขนาดภาพที่ใช้บ่อย
 */
export const IMAGE_SIZES = {
  // ขนาดสำหรับการ์ดบทความ
  CARD: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  // ขนาดสำหรับ hero image
  HERO: '(max-width: 1024px) 100vw, 50vw',
  // ขนาดสำหรับ thumbnail
  THUMBNAIL: '160px',
  // ขนาดสำหรับ featured image ในบทความ
  FEATURED: '(max-width: 1024px) 100vw, 66vw',
  // ขนาดสำหรับ sidebar
  SIDEBAR: '300px',
} as const;
