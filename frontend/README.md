# TechNews Platform - Frontend

Frontend สำหรับระบบ TechNews Platform - เว็บไซต์ข่าวและบทความเทคโนโลยี

## ภาพรวม

Frontend นี้พัฒนาด้วย **Next.js 14+ App Router + TypeScript** เน้น **SEO** และ **Performance**

## เทคโนโลยีที่ใช้

| เทคโนโลยี | รายละเอียด |
|-----------|-------------|
| Next.js | 14+ - React Framework (App Router) |
| React | 18+ - UI Library |
| TypeScript | 5.x |
| Tailwind CSS | Styling |
| Axios | HTTP Client |
| Zod | Validation |
| Jest + React Testing Library | Testing |

## โครงสร้างโปรเจกต์

```
frontend/
├── app/                      # Next.js App Router
│   ├── (public)/            # Public routes group
│   │   ├── page.tsx         # Homepage
│   │   ├── layout.tsx       # Public layout
│   │   ├── news/
│   │   │   ├── page.tsx     # All articles list
│   │   │   └── [slug]/      # Article detail
│   │   │       └── page.tsx
│   │   ├── category/
│   │   │   └── [slug]/      # Category page
│   │   │       └── page.tsx
│   │   ├── tag/
│   │   │   └── [slug]/      # Tag page
│   │   │       └── page.tsx
│   │   └── search/
│   │       └── page.tsx     # Search results
│   │
│   ├── admin/               # Admin routes (protected)
│   │   ├── layout.tsx       # Admin layout with auth check
│   │   ├── page.tsx         # Dashboard
│   │   ├── login/
│   │   │   └── page.tsx     # Login page
│   │   ├── articles/
│   │   │   ├── page.tsx     # Article management
│   │   │   ├── new/
│   │   │   │   └── page.tsx # Create article
│   │   │   └── [id]/
│   │   │       └── edit/
│   │   │           └── page.tsx # Edit article
│   │   ├── categories/
│   │   │   └── page.tsx     # Category management
│   │   └── tags/
│   │       └── page.tsx     # Tag management
│   │
│   ├── api/                 # API routes (BFF pattern)
│   ├── layout.tsx           # Root layout
│   ├── not-found.tsx        # 404 page
│   ├── error.tsx            # Error boundary
│   ├── sitemap.ts           # Auto-generated sitemap
│   └── robots.ts            # robots.txt
│
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Skeleton.tsx
│   │   ├── Pagination.tsx
│   │   └── OptimizedImage.tsx
│   │
│   ├── news/                # News/Public components
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── ArticleCard.tsx
│   │   ├── ArticleGrid.tsx
│   │   ├── ArticleContent.tsx
│   │   ├── YouTubeEmbed.tsx
│   │   ├── RelatedArticles.tsx
│   │   ├── Breadcrumb.tsx
│   │   └── SearchBox.tsx
│   │
│   └── admin/               # Admin components
│       ├── Sidebar.tsx
│       ├── Header.tsx
│       ├── RichTextEditor.tsx
│       ├── ArticleForm.tsx
│       └── ArticlePreview.tsx
│
├── lib/                     # Utilities
│   ├── api.ts               # Axios instance
│   ├── auth.ts              # Auth helpers
│   ├── utils.ts             # Utility functions
│   └── constants.ts         # Constants
│
├── types/                   # TypeScript types
│   └── index.ts
│
├── hooks/                   # Custom React hooks
│
└── public/                  # Static assets
```

## การติดตั้ง

### 1. ติดตั้ง dependencies

```bash
cd frontend
npm install
```

### 2. ตั้งค่า Environment Variables

```bash
cp .env.example .env.local
```

แก้ไขไฟล์ `.env.local`:

```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=TechNews
```

### 3. เริ่ม Development Server

```bash
npm run dev
```

Server จะทำงานที่ `http://localhost:3000`

## Scripts

```bash
# Development
npm run dev              # Start dev server (port 3000)
npm run build            # Build for production
npm run start            # Start production server

# Linting
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues

# Type checking
npm run type-check       # Run TypeScript type check
```

## Routes

### Public Pages (ไม่ต้อง Authentication)

| Route | Description |
|-------|-------------|
| `/` | Homepage - บทความเด่น, ล่าสุด, ยอดนิยม |
| `/news` | รายการบทความทั้งหมด |
| `/news/[slug]` | หน้าอ่านบทความ |
| `/category/[slug]` | บทความตามหมวดหมู่ |
| `/tag/[slug]` | บทความตามแท็ก |
| `/search` | ผลการค้นหา |

### Admin Pages (ต้อง Authentication)

| Route | Description |
|-------|-------------|
| `/admin/login` | หน้า Login |
| `/admin` | Dashboard |
| `/admin/articles` | จัดการบทความ |
| `/admin/articles/new` | สร้างบทความใหม่ |
| `/admin/articles/[id]/edit` | แก้ไขบทความ |
| `/admin/categories` | จัดการหมวดหมู่ |
| `/admin/tags` | จัดการแท็ก |

## Features

### SEO Optimization

- ✅ **Server-Side Rendering (SSR)** สำหรับทุก public pages
- ✅ **Dynamic Meta Tags** - generateMetadata() ใน Next.js
- ✅ **Open Graph** tags สำหรับ social sharing
- ✅ **Twitter Card** tags
- ✅ **JSON-LD Structured Data**:
  - `NewsArticle` สำหรับบทความ
  - `WebSite` สำหรับหน้าแรก
  - `BreadcrumbList` สำหรับ breadcrumb
- ✅ **Auto-generated Sitemap** - `app/sitemap.ts`
- ✅ **Robots.txt** - block /admin routes

### Performance Optimization

- ✅ **Image Optimization** - next/image with lazy loading
- ✅ **Code Splitting** - automatic by Next.js
- ✅ **ISR (Incremental Static Regeneration)** - สำหรับ static pages
- ✅ **Cache Headers** - จาก backend
- ✅ **Bundle Optimization** - dynamic imports สำหรับ heavy components

### Responsive Design

- ✅ **Mobile First** - breakpoints: 320px, 768px, 1024px, 1280px
- ✅ **Touch targets** ขั้นต่ำ 44x44px บน mobile
- ✅ **Hamburger menu** บน mobile
- ✅ **Optimized images** สำหรับทุกขนาดหน้าจอ

### Security

- ✅ **JWT in httpOnly Cookies** - ไม่เก็บใน localStorage
- ✅ **CSP Headers** - จาก backend
- ✅ **Input Sanitization** - ก่อน render HTML content
- ✅ **No dangerouslySetInnerHTML** โดยไม่ sanitize

## API Client

ใช้ **Axios** สำหรับ HTTP requests พร้อม configuration:

```typescript
// lib/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, // ส่ง cookies ไปกับทุก request
});

export default api;
```

### การใช้งาน

```typescript
import api from '@/lib/api';

// GET request
const { data } = await api.get('/public/articles');

// POST request
const { data } = await api.post('/admin/articles', articleData);
```

## Authentication

ใช้ **JWT** ที่เก็บใน **httpOnly Cookie** (ไม่ใช่ localStorage):

- Cookie ถูกสร้างโดย backend
- Frontend ไม่ต้องจัดการ token เอง
- Cookie ถูกส่งโดยอัตโนมัติกับทุก request (withCredentials: true)
- ตรวจสอบ auth ผ่าน `/api/v1/auth/me`

### Auth Flow

1. User login ที่ `/admin/login`
2. Backend ตั้งค่า httpOnly cookie
3. Frontend redirect ไป `/admin`
4. Admin layout ตรวจสอบ auth ผ่าน `/api/v1/auth/me`
5. ถ้าไม่ผ่าน → redirect ไป `/admin/login`

## Rich Text Editor

ใช้ **TipTap** สำหรับ Rich Text Editor:

### Features

- Bold, Italic, Underline, Strikethrough
- Headings (H1, H2, H3)
- Ordered & Unordered lists
- Links
- Blockquotes
- Code (inline & blocks)
- Images (URL input)
- YouTube embeds

### Security

- HTML content ถูก sanitize โดย backend ก่อนบันทึก
- ป้องกัน XSS attacks

## Default Admin Credentials

```
Email: admin@technews.local
Password: Admin123!
```

⚠️ **ควรเปลี่ยนรหัสผ่านทันทีหลังจาก login ครั้งแรก**

## License

MIT
