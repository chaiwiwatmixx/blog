import React from 'react';
import Link from 'next/link';

// อินเตอร์เฟซสำหรับ props ของ Footer
interface FooterProps {
  categories?: { name: string; slug: string }[];
}

/**
 * คอมโพเนนต์ Footer สำหรับหน้าเว็บสาธารณะ
 * แสดงข้อมูลลิขสิทธิ์, ลิงก์สำคัญ, และข้อมูลติดต่อ
 */
export default function Footer({ categories = [] }: FooterProps) {
  const currentYear = new Date().getFullYear();

  // ลิงก์ที่อยู่ใน Footer
  const footerLinks = {
    about: [
      { name: 'เกี่ยวกับเรา', href: '/about' },
      { name: 'ติดต่อเรา', href: '/contact' },
      { name: 'ลงโฆษณา', href: '/advertise' },
    ],
    legal: [
      { name: 'นโยบายความเป็นส่วนตัว', href: '/privacy' },
      { name: 'ข้อกำหนดการใช้งาน', href: '/terms' },
    ],
  };

  return (
    <footer className="bg-gray-900 text-gray-300">
      {/* ส่วนหลักของ Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* คอลัมน์ 1: เกี่ยวกับ TechNews */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">TechNews</h3>
            <p className="text-sm text-gray-400 mb-4">
              แหล่งรวมข่าวสารและบทความเทคโนโลยีที่ทันสมัย อัปเดตทุกวันเพื่อให้คุณไม่พลาดทุกความเคลื่อนไหวในวงการเทค
            </p>
            {/* ไอคอนโซเชียลมีเดีย */}
            <div className="flex space-x-4">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="GitHub"
              >
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>

          {/* คอลัมน์ 2: หมวดหมู่ยอดนิยม */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">หมวดหมู่</h3>
            <ul className="space-y-2">
              {categories.slice(0, 5).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <>
                  <li>
                    <span className="text-sm text-gray-500">AI & Machine Learning</span>
                  </li>
                  <li>
                    <span className="text-sm text-gray-500">Software Development</span>
                  </li>
                  <li>
                    <span className="text-sm text-gray-500">Hardware & Gadgets</span>
                  </li>
                  <li>
                    <span className="text-sm text-gray-500">Startup & Business</span>
                  </li>
                  <li>
                    <span className="text-sm text-gray-500">Security & Privacy</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* คอลัมน์ 3: เกี่ยวกับเรา */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">เกี่ยวกับ</h3>
            <ul className="space-y-2">
              {footerLinks.about.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* คอลัมน์ 4: กฎหมาย */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">กฎหมาย</h3>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ส่วนล่างสุด: ลิขสิทธิ์ */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-sm text-gray-500">
              © {currentYear} TechNews. สงวนลิขสิทธิ์ทั้งหมด
            </p>
            <p className="text-sm text-gray-500 mt-2 md:mt-0">
              สร้างด้วย ❤️ สำหรับคนรักเทคโนโลยี
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
