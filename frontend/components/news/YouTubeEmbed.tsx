import React from 'react';

// อินเตอร์เฟซสำหรับ props ของ YouTubeEmbed
interface YouTubeEmbedProps {
  videoUrl: string;
  title?: string;
  className?: string;
}

/**
 * คอมโพเนนต์ YouTubeEmbed สำหรับฝังวิดีโอ YouTube
 * รองรับการแสดงผลแบบ responsive iframe
 * 
 * ฟีเจอร์:
 * - แยก video ID จาก URL ต่างๆ (youtube.com, youtu.be)
 * - แสดงผลแบบ responsive 16:9
 * - Lazy loading เพื่อประสิทธิภาพ
 */
export default function YouTubeEmbed({
  videoUrl,
  title = 'YouTube video',
  className = '',
}: YouTubeEmbedProps) {
  // ฟังก์ชันแยก video ID จาก YouTube URL
  const getVideoId = (url: string): string | null => {
    const patterns = [
      // รูปแบบ: youtube.com/watch?v=VIDEO_ID
      /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/)([^"&?/\s]{11})/,
      // รูปแบบ: youtu.be/VIDEO_ID
      /youtu\.be\/([^"&?/\s]{11})/,
      // รูปแบบ: youtube.com/shorts/VIDEO_ID
      /youtube\.com\/shorts\/([^"&?/\s]{11})/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  };

  const videoId = getVideoId(videoUrl);

  // ถ้าไม่สามารถแยก video ID ได้ แสดงข้อความแจ้งเตือน
  if (!videoId) {
    return (
      <div
        className={`bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center ${className}`}
      >
        <p className="text-gray-500">ไม่สามารถแสดงวิดีโอได้</p>
        <p className="text-sm text-gray-400 mt-1">URL ไม่ถูกต้อง</p>
      </div>
    );
  }

  // สร้าง embed URL (ใช้ youtube-nocookie.com เพื่อ privacy)
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;

  return (
    <div className={`relative w-full ${className}`}>
      {/* Wrapper สำหรับรักษาอัตราส่วน 16:9 */}
      <div className="relative pb-[56.25%] h-0 overflow-hidden rounded-lg bg-gray-900">
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
          className="absolute top-0 left-0 w-full h-full border-0"
        />
      </div>

      {/* ลิงก์ดูบน YouTube (สำหรับ accessibility) */}
      <div className="mt-2 text-right">
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-gray-500 hover:text-primary-600 transition-colors"
        >
          ดูบน YouTube →
        </a>
      </div>
    </div>
  );
}

/**
 * ฟังก์ชันตรวจสอบว่า URL เป็น YouTube URL ที่ถูกต้องหรือไม่
 * ใช้สำหรับ validate ก่อนแสดงผล
 */
export function isValidYouTubeUrl(url: string): boolean {
  const patterns = [
    /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[^"&?/\s]{11}/,
    /^https?:\/\/(www\.)?youtu\.be\/[^"&?/\s]{11}/,
    /^https?:\/\/(www\.)?youtube\.com\/embed\/[^"&?/\s]{11}/,
    /^https?:\/\/(www\.)?youtube\.com\/shorts\/[^"&?/\s]{11}/,
  ];

  return patterns.some((pattern) => pattern.test(url));
}
