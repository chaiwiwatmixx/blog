import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'TechNews - ข่าวเทคโนโลยี',
    template: '%s | TechNews',
  },
  description: 'เว็บข่าวและบทความเทคโนโลยีที่คุณวางใจ',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
