/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

const nextConfig = {
  // สร้าง production server แบบ standalone (รวม node_modules ที่จำเป็นเท่านั้น)
  // ทำให้ Docker image เล็กลงมากและ deploy ง่ายขึ้น
  output: 'standalone',

  // Image optimization configuration
  images: {
    // อนุญาตรูปภาพจากทุก domain (เพราะใช้ URL ภายนอก)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    // กำหนดค่า default สำหรับ image optimization
    // deviceSizes: ขนาดหน้าจอที่ใช้ generate srcset
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    // imageSizes: ขนาดภาพเพิ่มเติมสำหรับ responsive images
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // รูปแบบภาพที่รองรับ (WebP, AVIF)
    formats: ['image/avif', 'image/webp'],
    // เวลา cache สำหรับ optimized images (default: 60 วินาที)
    // ใน production ควรเพิ่มเป็น 3600 (1 ชั่วโมง) หรือมากกว่า
    minimumCacheTTL: 60,
  },
  // Experimental features
  experimental: {
    // เปิดใช้งาน optimizeCss เพื่อลดขนาด CSS
    optimizeCss: true,
  },
  // Headers สำหรับ caching
  async headers() {
    return [
      {
        // Apply cache headers ให้ static assets
        source: '/:path(.*\\.(?:jpg|jpeg|png|gif|ico|svg|webp|avif))',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Apply cache headers ให้ Next.js optimized images
        source: '/_next/image/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
