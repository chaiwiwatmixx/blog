<!--
Sync Impact Report:
- Version change: 0.0.0 → 1.0.0 (2026-02-14) — Initial constitution creation
- Version change: 1.0.0 → 1.1.0 (2026-02-20) — MINOR: Added Course Module guidelines
- Change type (v1.1.0): MINOR (New section added, no existing principles removed or redefined)
- Added sections: IX. Course Module Guidelines (9.1–9.6), Course rules in Do’s/Don’ts
- Modified sections: Tech Stack Roles (added Course Module scope), II.2.3 Database (added Course models)
- Removed sections: None
- Templates requiring updates: ✅ plan-template.md (compatible), ✅ spec-template.md (compatible), ✅ tasks-template.md (compatible, added [COURSE] category)
- Follow-up TODOs: None
-->

# TechNews Constitution
## รัฐธรรมนูญโปรเจกต์เว็บข่าวเทคโนโลยี

---

## Tech Stack (ห้ามเปลี่ยนแปลง)

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js (App Router) |
| **HTTP Client** | Axios |
| **Backend** | Node.js + Express |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Image** | URL เท่านั้น (ไม่เก็บไฟล์ใน server) |
| **Video** | YouTube embed เท่านั้น |

**Roles ในระบบ**:
- **Admin**: จัดการข่าว/บทความ, จัดการหมวดหมู่, ดู analytics, จัดการ Course และ Instructor
- **User**: อ่านข่าว/บทความ, ดูรายการและรายละเอียด Course (ไม่มีระบบสมัครสมาชิก / สมัครเรียน / ชำระเงิน)

**โมดูลในระบบ**:
- **Blog Module**: ข่าวและบทความเทคโนโลยี — Admin CRUD, User อ่าน/ค้นหา
- **Course Module**: แสดงข้อมูลคอร์สเรียน (display-only) — Admin CRUD, User ดู/ค้นหา **ไม่มี** enrollment, payment, หรือ user login

---

## I. Core Engineering Principles (หลักการวิศวกรรมหลัก)

### 1.1 Separation of Concerns (แยกส่วนชัดเจน)

ทุก layer ต้องแยกความรับผิดชอบอย่างชัดเจน:

- **Frontend**: รับผิดชอบ UI/UX, State management, SEO rendering
- **Backend**: รับผิดชอบ Business logic, Authentication, API endpoints
- **Database**: รับผิดชอบ Data persistence, Integrity constraints, Indexing

**กฎ**:
- ห้าม Frontend เข้าถึง Database โดยตรง ต้องผ่าน API เสมอ
- ห้าม Business logic อยู่ใน Frontend
- ห้าม SQL queries อยู่ใน route handlers โดยตรง ต้องผ่าน Prisma service layer

### 1.2 Single Source of Truth (แหล่งข้อมูลเดียว)

- Types/Interfaces ต้องกำหนดที่เดียวและ share ระหว่าง Frontend/Backend
- Environment variables จัดเก็บใน `.env` files แยกตาม environment
- Database schema เป็น source of truth สำหรับ data structure ทั้งหมด

### 1.3 Fail-Fast Principle (ล้มเหลวเร็ว)

- Validate input ที่ edge ของระบบ (API entry points)
- ใช้ TypeScript strict mode ทุก layer
- ตรวจจับ errors เร็วที่สุดและ return meaningful error messages

### 1.4 Convention Over Configuration (ใช้ convention มากกว่า config)

- ใช้ Next.js App Router conventions (file-based routing)
- ใช้ Prisma conventions สำหรับ database operations
- ตั้งชื่อตาม pattern ที่กำหนดไว้อย่างเคร่งครัด

---

## II. Architecture Guidelines (แนวทางสถาปัตยกรรม)

### 2.1 Frontend Architecture (Next.js App Router)

```
frontend/
├── app/                    # App Router pages
│   ├── (public)/          # Public routes (ข่าว, หน้าแรก)
│   │   ├── page.tsx       # หน้าแรก
│   │   ├── news/
│   │   │   ├── [slug]/    # Dynamic route สำหรับข่าว
│   │   │   └── page.tsx   # รายการข่าว
│   │   └── category/
│   │       └── [slug]/    # หมวดหมู่
│   ├── admin/             # Admin routes (protected)
│   │   ├── layout.tsx     # Admin layout with auth check
│   │   ├── dashboard/
│   │   ├── articles/
│   │   └── categories/
│   ├── api/               # API routes (BFF pattern สำหรับ auth)
│   ├── layout.tsx         # Root layout
│   └── globals.css
├── components/
│   ├── ui/                # Reusable UI components
│   ├── news/              # News-specific components
│   └── admin/             # Admin-specific components
├── lib/
│   ├── api.ts             # Axios instance & API functions
│   ├── utils.ts           # Utility functions
│   └── constants.ts       # Constants
├── hooks/                 # Custom React hooks
├── types/                 # Shared TypeScript types
└── public/                # Static assets
```

**กฎ Frontend**:
- ใช้ Server Components เป็น default สำหรับ SEO
- ใช้ Client Components เฉพาะเมื่อต้องการ interactivity
- ห้ามใช้ `use client` บน page level ยกเว้นจำเป็นจริงๆ
- Image ทั้งหมดต้องใช้ `next/image` พร้อม optimization

### 2.2 Backend Architecture (Express)

```
backend/
├── src/
│   ├── routes/            # Express route definitions
│   │   ├── articles.ts
│   │   ├── categories.ts
│   │   ├── auth.ts
│   │   └── index.ts       # Route aggregator
│   ├── controllers/       # Request handlers
│   │   ├── articleController.ts
│   │   ├── categoryController.ts
│   │   └── authController.ts
│   ├── services/          # Business logic layer
│   │   ├── articleService.ts
│   │   ├── categoryService.ts
│   │   └── authService.ts
│   ├── middlewares/       # Express middlewares
│   │   ├── auth.ts        # Authentication middleware
│   │   ├── validate.ts    # Request validation
│   │   └── errorHandler.ts
│   ├── utils/             # Utility functions
│   ├── types/             # TypeScript types
│   └── app.ts             # Express app setup
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── migrations/        # Database migrations
│   └── seed.ts            # Seed data
└── tests/                 # Test files
```

**กฎ Backend**:
- ทุก route ต้องผ่าน validation middleware
- Business logic อยู่ใน services layer เท่านั้น
- Controllers ทำหน้าที่แค่ parse request และ return response
- ใช้ Prisma client เฉพาะใน services layer

### 2.3 Database Architecture (PostgreSQL + Prisma)

**Core Entities**:

```prisma
model Article {
  id          String   @id @default(cuid())
  title       String
  slug        String   @unique
  excerpt     String
  content     String   @db.Text
  imageUrl    String?
  videoUrl    String?  // YouTube embed URL only
  published   Boolean  @default(false)
  publishedAt DateTime?
  views       Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  categoryId  String
  category    Category @relation(fields: [categoryId], references: [id])
  authorId    String
  author      Admin    @relation(fields: [authorId], references: [id])
}

model Category {
  id          String    @id @default(cuid())
  name        String
  slug        String    @unique
  description String?
  articles    Article[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Admin {
  id        String    @id @default(cuid())
  email     String    @unique
  password  String    // bcrypt hashed
  name      String
  articles  Article[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}
```

**Course Module Entities** (v1.1.0):

```prisma
model Instructor {
  id        String   @id @default(cuid())
  name      String
  bio       String?  @db.Text
  avatarUrl String?
  courses   Course[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Course {
  id               String        @id @default(cuid())
  title            String
  slug             String        @unique
  shortDescription String
  fullDescription  String?       @db.Text
  price            Decimal       @default(0)
  level            CourseLevel
  totalDuration    String?
  coverImageUrl    String
  instructorId     String
  instructor       Instructor    @relation(fields: [instructorId], references: [id])
  status           CourseStatus  @default(DRAFT)
  publishedAt      DateTime?
  sortOrder        Int           @default(0)
  sections         CourseSection[]
  learnItems       CourseLearnItem[]
  audiences        CourseAudience[]
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt
  @@index([slug])
  @@index([status])
  @@index([level])
}

model CourseSection {
  id        String         @id @default(cuid())
  courseId  String
  title     String
  order     Int
  course    Course         @relation(fields: [courseId], references: [id])
  lessons   CourseLesson[]
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt
  @@index([courseId, order])
}

model CourseLesson {
  id              String        @id @default(cuid())
  sectionId       String
  title           String
  durationMinutes Int           @default(0)
  description     String?
  order           Int
  section         CourseSection @relation(fields: [sectionId], references: [id])
  @@index([sectionId, order])
}

model CourseLearnItem {
  id       String @id @default(cuid())
  courseId String
  text     String
  order    Int
  course   Course @relation(fields: [courseId], references: [id])
  @@index([courseId, order])
}

model CourseAudience {
  id       String @id @default(cuid())
  courseId String
  text     String
  order    Int
  course   Course @relation(fields: [courseId], references: [id])
  @@index([courseId, order])
}

enum CourseLevel  { BEGINNER INTERMEDIATE ADVANCED }
enum CourseStatus { DRAFT PUBLISHED ARCHIVED }
```

**กฎ Database**:
- ทุก table ต้องมี `id`, `createdAt`, `updatedAt`
- ใช้ `cuid()` สำหรับ primary key (ไม่ใช่ auto-increment)
- Slug ต้อง unique และใช้สำหรับ URL
- Foreign keys ต้อง define relationships อย่างชัดเจน
- Index columns ที่ใช้ในการ query บ่อย (slug, categoryId, published)

---

## III. Coding Standards (มาตรฐานการเขียนโค้ด)

### 3.1 Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| **Files/Folders** | kebab-case | `article-card.tsx`, `auth-service.ts` |
| **Components** | PascalCase | `ArticleCard`, `NewsGrid` |
| **Functions** | camelCase | `getArticleBySlug`, `formatDate` |
| **Constants** | SCREAMING_SNAKE_CASE | `API_BASE_URL`, `MAX_PAGE_SIZE` |
| **Types/Interfaces** | PascalCase | `Article`, `ApiResponse<T>` |
| **Database tables** | PascalCase (Prisma) | `Article`, `Category` |
| **API endpoints** | kebab-case | `/api/articles`, `/api/admin/auth` |
| **URL slugs** | kebab-case | `latest-tech-news-2025` |

### 3.2 File Organization Rules

- **1 component per file** (ยกเว้น small helper components)
- **Co-locate related files**: tests อยู่ข้างๆ source file หรือใน `__tests__` folder
- **Barrel exports**: ใช้ `index.ts` สำหรับ re-exports ใน folders
- **Max file size**: 300 lines (แยก file ถ้าเกิน)

### 3.3 TypeScript Rules

```typescript
// ✅ ถูกต้อง: Explicit return types
function getArticle(slug: string): Promise<Article | null> {
  return prisma.article.findUnique({ where: { slug } });
}

// ❌ ผิด: Implicit any
function getArticle(slug) {
  return prisma.article.findUnique({ where: { slug } });
}

// ✅ ถูกต้อง: Use interfaces for objects
interface CreateArticleInput {
  title: string;
  content: string;
  categoryId: string;
}

// ❌ ผิด: Inline types for complex objects
function createArticle(data: { title: string; content: string; }) {}
```

### 3.4 API Response Format

ทุก API response ต้องใช้ format เดียวกัน:

```typescript
// Success response
interface SuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

// Error response
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
```

### 3.5 Error Handling

```typescript
// Backend: Use custom error classes
class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

// Usage
throw new AppError(404, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ');
```

---

## IV. Security Baseline (มาตรฐานความปลอดภัย)

### 4.1 Authentication (Admin Only)

- ใช้ **JWT** สำหรับ admin authentication
- Token expiry: **24 ชั่วโมง**
- Refresh token: **7 วัน**
- Password: **bcrypt** with cost factor 12
- ห้ามเก็บ token ใน localStorage (ใช้ httpOnly cookie)

```typescript
// JWT payload structure
interface JWTPayload {
  sub: string;      // Admin ID
  email: string;
  iat: number;
  exp: number;
}
```

### 4.2 Authorization

```typescript
// Middleware สำหรับ protected routes
const requireAdmin = async (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) {
    throw new AppError(401, 'UNAUTHORIZED', 'กรุณาเข้าสู่ระบบ');
  }
  // Verify and attach admin to request
};
```

### 4.3 Input Validation

ทุก API endpoint ต้องมี validation:

```typescript
// ใช้ Zod สำหรับ validation
const createArticleSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  categoryId: z.string().cuid(),
  imageUrl: z.string().url().optional(),
  videoUrl: z.string().url().refine(
    url => url.includes('youtube.com') || url.includes('youtu.be'),
    'ต้องเป็น YouTube URL เท่านั้น'
  ).optional(),
});
```

### 4.4 XSS Prevention

- **Frontend**: ใช้ React's built-in XSS protection (ห้ามใช้ `dangerouslySetInnerHTML` ยกเว้นจำเป็น)
- **Backend**: Sanitize HTML content ก่อนบันทึก
- **Content**: ใช้ library เช่น `DOMPurify` สำหรับ rich text content

```typescript
// Sanitize content before saving
import DOMPurify from 'isomorphic-dompurify';

const sanitizedContent = DOMPurify.sanitize(rawContent, {
  ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'strong', 'em', 'a', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre'],
  ALLOWED_ATTR: ['href', 'target', 'rel'],
});
```

### 4.5 Security Headers

```typescript
// Express security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      frameSrc: ["'self'", "https://www.youtube.com"],
    },
  },
}));
```

### 4.6 Rate Limiting

```typescript
// ป้องกัน brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,                    // 5 attempts
  message: 'ลองใหม่อีกครั้งใน 15 นาที'
});

app.use('/api/auth/login', authLimiter);
```

---

## V. SEO Principles (หลักการ SEO)

### 5.1 URL Structure

```
✅ ถูกต้อง:
/news/ai-breakthrough-2025
/category/artificial-intelligence
/news?page=2

❌ ผิด:
/news?id=123
/article/123
/news/AI_Breakthrough_2025
```

**Slug Rules**:
- ใช้ lowercase เท่านั้น
- ใช้ hyphen (-) แทน space
- ความยาว 50-60 characters
- ไม่มี special characters
- สร้างอัตโนมัติจาก title แต่ให้ admin แก้ไขได้

### 5.2 Meta Tags (Server-Side)

```typescript
// app/news/[slug]/page.tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const article = await getArticle(params.slug);
  
  return {
    title: `${article.title} | TechNews`,
    description: article.excerpt.substring(0, 160),
    openGraph: {
      title: article.title,
      description: article.excerpt,
      images: [article.imageUrl],
      type: 'article',
      publishedTime: article.publishedAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: [article.imageUrl],
    },
  };
}
```

### 5.3 Structured Data (JSON-LD)

```typescript
// ทุกหน้าบทความต้องมี
const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  headline: article.title,
  image: article.imageUrl,
  datePublished: article.publishedAt,
  dateModified: article.updatedAt,
  author: {
    '@type': 'Person',
    name: article.author.name,
  },
  publisher: {
    '@type': 'Organization',
    name: 'TechNews',
    logo: { '@type': 'ImageObject', url: '/logo.png' },
  },
};
```

### 5.4 Sitemap & Robots

```typescript
// app/sitemap.ts - Auto-generate sitemap
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getAllPublishedArticles();
  
  return [
    { url: 'https://technews.com', lastModified: new Date(), priority: 1 },
    { url: 'https://technews.com/news', lastModified: new Date(), priority: 0.9 },
    ...articles.map(article => ({
      url: `https://technews.com/news/${article.slug}`,
      lastModified: article.updatedAt,
      priority: 0.8,
    })),
  ];
}
```

### 5.5 Canonical URLs

ทุกหน้าต้องมี canonical URL:

```typescript
// ใน metadata
alternates: {
  canonical: `https://technews.com/news/${article.slug}`,
}
```

---

## VI. Performance Principles (หลักการ Performance)

### 6.1 Core Web Vitals Targets

| Metric | Target | Critical |
|--------|--------|----------|
| **LCP** (Largest Contentful Paint) | < 2.5s | < 4.0s |
| **FID** (First Input Delay) | < 100ms | < 300ms |
| **CLS** (Cumulative Layout Shift) | < 0.1 | < 0.25 |
| **TTFB** (Time to First Byte) | < 600ms | < 1.8s |

### 6.2 Image Optimization

```typescript
// ✅ ถูกต้อง: ใช้ next/image
<Image
  src={article.imageUrl}
  alt={article.title}
  width={800}
  height={450}
  loading="lazy"        // Lazy load สำหรับ below-the-fold
  priority={isHero}     // Priority สำหรับ hero image
  placeholder="blur"
  blurDataURL={blurHash}
/>

// ❌ ผิด: ใช้ <img> tag โดยตรง
<img src={article.imageUrl} />
```

### 6.3 Lazy Loading Strategy

- **Above the fold**: `priority={true}`, ไม่ lazy load
- **Below the fold**: `loading="lazy"`
- **Components**: ใช้ `dynamic()` สำหรับ heavy components
- **Routes**: Next.js auto-splits by route

```typescript
// Lazy load heavy components
const RichTextEditor = dynamic(() => import('@/components/admin/RichTextEditor'), {
  loading: () => <EditorSkeleton />,
  ssr: false,
});
```

### 6.4 Caching Strategy

**Frontend (Next.js)**:
```typescript
// Static pages: ISR with revalidation
export const revalidate = 60; // Revalidate every 60 seconds

// API calls from server components
const article = await fetch(`${API_URL}/articles/${slug}`, {
  next: { revalidate: 60 }
});
```

**Backend (Express)**:
```typescript
// Cache headers for static content
app.use('/api/articles', (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60, s-maxage=120');
  next();
});

// No cache for admin endpoints
app.use('/api/admin', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
```

### 6.5 Minimal JavaScript

- ใช้ Server Components เป็น default
- Bundle size budget: < 100KB (gzipped) for initial load
- ห้าม import ทั้ง library เมื่อใช้แค่บางส่วน:

```typescript
// ✅ ถูกต้อง: Tree-shakeable import
import { format } from 'date-fns';

// ❌ ผิด: Import ทั้ง library
import * as dateFns from 'date-fns';
```

### 6.6 Database Performance

```typescript
// ✅ ถูกต้อง: Select only needed fields
const articles = await prisma.article.findMany({
  select: {
    id: true,
    title: true,
    slug: true,
    excerpt: true,
    imageUrl: true,
    publishedAt: true,
    category: { select: { name: true, slug: true } },
  },
  where: { published: true },
  orderBy: { publishedAt: 'desc' },
  take: 10,
});

// ❌ ผิด: Select all fields
const articles = await prisma.article.findMany();
```

---

## VII. UX/UI Principles (หลักการ UX/UI สำหรับเว็บข่าว)

### 7.1 Design System

- **Primary Color**: ใช้สีที่สื่อถึง technology (เช่น blue, cyan)
- **Typography**: Sans-serif สำหรับ headings, serif สำหรับ body (readability)
- **Spacing**: ใช้ 4px base unit (4, 8, 12, 16, 24, 32, 48, 64)
- **Border Radius**: Subtle (4-8px), ไม่เกิน 12px

### 7.2 Layout Principles

**Homepage**:
- Hero section พร้อมข่าวเด่น
- Grid layout สำหรับข่าวล่าสุด
- Sidebar สำหรับหมวดหมู่/ข่าวยอดนิยม
- Clear visual hierarchy

**Article Page**:
- Title → Image → Content flow
- Readable line width (60-80 characters)
- Sticky navigation/share buttons
- Related articles ท้ายบทความ

### 7.3 Mobile-First Responsive

```css
/* Breakpoints */
--mobile: 320px;
--tablet: 768px;
--desktop: 1024px;
--wide: 1280px;
```

- Design สำหรับ mobile ก่อน
- Touch targets: minimum 44x44px
- ไม่มี horizontal scroll บน mobile
- Font size minimum 16px บน mobile

### 7.4 Reading Experience

- **Line Height**: 1.6-1.8 สำหรับ body text
- **Contrast Ratio**: minimum 4.5:1 (WCAG AA)
- **Dark Mode**: รองรับ system preference
- **Focus States**: ชัดเจนสำหรับ keyboard navigation

### 7.5 Loading States

```typescript
// ทุก async action ต้องมี loading state
<ArticleCard>
  {isLoading ? <ArticleSkeleton /> : <ArticleContent />}
</ArticleCard>

// Skeleton ต้องมีขนาดเท่ากับ actual content
// เพื่อป้องกัน layout shift (CLS)
```

### 7.6 Error States

- แสดง error message ที่เข้าใจง่าย (ไม่ใช่ technical error)
- มี retry action สำหรับ recoverable errors
- 404 page ที่มีประโยชน์ (แนะนำบทความอื่น)

---

## VIII. สิ่งที่ควรทำ และไม่ควรทำ

### ✅ สิ่งที่ต้องทำ (MUST DO)

| หมวด | กฎ |
|------|-----|
| **Architecture** | แยก Frontend/Backend/Database ชัดเจน |
| **Architecture** | ใช้ Server Components สำหรับ SEO-critical pages |
| **Security** | Hash passwords ด้วย bcrypt |
| **Security** | Validate ทุก input ที่ API endpoints |
| **Security** | ใช้ httpOnly cookies สำหรับ tokens |
| **Performance** | ใช้ `next/image` สำหรับทุกรูปภาพ |
| **Performance** | Implement lazy loading สำหรับ below-the-fold content |
| **SEO** | Generate dynamic meta tags สำหรับทุกหน้า |
| **SEO** | ใช้ semantic HTML (article, header, nav, main) |
| **Code** | ใช้ TypeScript strict mode |
| **Code** | Handle errors gracefully ทุก async operation |
| **Testing** | Write tests สำหรับ critical paths (auth, CRUD) |
| **Database** | ใช้ migrations สำหรับ schema changes |
| **Course** | ใช้ `order` field (Int) สำหรับ Section/Lesson ordering (ไม่ใช้ `createdAt`) |
| **Course** | ระบุ `@@index([parentId, order])` สำหรับทุก ordered child table |
| **Course** | Reuse `RichTextEditor`, `slug.ts`, `sanitize.ts`, admin layout จาก Blog เสมอ |
| **Course** | Soft delete Course ด้วย `status = ARCHIVED` แทน hard delete |

### ❌ สิ่งที่ห้ามทำ (MUST NOT)

| หมวด | กฎ |
|------|-----|
| **Architecture** | ห้าม Frontend access Database โดยตรง |
| **Architecture** | ห้ามเก็บ business logic ใน Frontend |
| **Security** | ห้ามเก็บ passwords เป็น plain text |
| **Security** | ห้ามเก็บ JWT ใน localStorage |
| **Security** | ห้ามใช้ `dangerouslySetInnerHTML` โดยไม่ sanitize |
| **Performance** | ห้ามใช้ `<img>` tag โดยตรง |
| **Performance** | ห้าม import entire libraries |
| **Performance** | ห้าม SELECT * ใน production queries |
| **SEO** | ห้ามใช้ query params สำหรับ article IDs |
| **SEO** | ห้ามมีหลาย URL สำหรับ content เดียวกัน |
| **Code** | ห้ามใช้ `any` type (ใช้ `unknown` แทน) |
| **Code** | ห้าม commit secrets หรือ .env files |
| **Database** | ห้าม manual schema changes (ใช้ migrations) |
| **Video** | ห้าม embed video จากแหล่งอื่นที่ไม่ใช่ YouTube |
| **Image** | ห้ามเก็บไฟล์รูปภาพใน server |
| **Course** | ห้าม implement enrollment, payment, หรือ user login ใน Course Module |
| **Course** | ห้ามใช้ JSON array field แทน separate table สำหรับ ordered lists (learnItems, audience, prerequisites) |
| **Course** | ห้าม re-implement slug generation, rich text editor, หรือ admin auth ใหม่แยกจาก Blog |
| **Course** | ห้ามวาง Course-specific components ใน `components/news/` หรือ `components/ui/` |

### ⚠️ ควรระวัง (SHOULD)

- ควรมี error boundaries สำหรับ React components
- ควรมี loading skeletons ที่ขนาดตรงกับ actual content
- ควร prefetch links ที่ likely to be clicked
- ควรมี offline fallback สำหรับ essential pages
- ควรมี analytics tracking (ไม่บังคับ)
- ควรรองรับ RSS feed สำหรับ subscribers

---

## IX. Course Module Guidelines (v1.1.0)

### 9.1 Module Scope — Display-Only Constraint

Course Module MUST ปฏิบัติตามขอบเขตต่อไปนี้อย่างเคร่งครัด:

| ✅ อนุญาต | ❌ ห้าม |
|-----------|--------|
| Admin CRUD Course, Section, Lesson, Instructor | ระบบสมัครเรียน (enrollment) |
| Admin publish/unpublish Course | ระบบชำระเงิน (payment) |
| User ดูรายการ Course (published เท่านั้น) | User account / login สำหรับ User ทั่วไป |
| User ดูรายละเอียด Course | Progress tracking |
| User ค้นหา/กรอง Course | Certificate / badge system |

Admin ใช้ JWT authentication เดิม (Blog module) — **ห้าม** สร้าง auth flow ใหม่

---

### 9.2 Data Modeling — Nested Content & Ordering

**กฎ MUST สำหรับ Ordered Lists ทุกประเภท**:

```typescript
// ✅ ถูกต้อง: ใช้ order field แยก table
model CourseLearnItem {
  id       String @id @default(cuid())
  courseId String
  text     String
  order    Int    // MUST: explicit ordering, ไม่ใช้ createdAt
  @@index([courseId, order])
}

// ❌ ผิด: เก็บ ordered list เป็น JSON array
model Course {
  learnItems Json  // ห้ามใช้ — ไม่สามารถ query/validate/reorder ได้
}
```

**กฎ Reorder Operation**:
- Input: `{ ids: string[] }` — array of IDs ตามลำดับใหม่
- Implementation: อัปเดต `order = index` ของแต่ละ item ใน transaction
- Delete: recalculate `order` ของ items ที่เหลือเพื่อป้องกัน gap

**กฎ Composite Index (MUST)**:
- ทุก child table ที่มี ordering ต้องมี `@@index([parentId, order])`

---

### 9.3 Soft Delete — Course Archival

```typescript
// ✅ ถูกต้อง: Soft delete via ARCHIVED status
enum CourseStatus { DRAFT | PUBLISHED | ARCHIVED }

// Delete flow:
// 1. Admin ลบ Course → ตั้ง status = ARCHIVED (ไม่แสดงต่อ User)
// 2. Hard delete: อนุญาตเฉพาะ status = DRAFT ที่ไม่เคย publish
```

**เหตุผล**: ป้องกัน SEO link rot และสูญหายของข้อมูลที่อาจมี external references

---

### 9.4 SEO สำหรับ Course Pages

**URL Structure (MUST)**:

```
/courses             # Course list page
/courses/{slug}      # Course detail page
```

> Slug ของ Course unique ใน `Course` table เท่านั้น — ไม่ conflict กับ Article slug

**JSON-LD `@type: Course` (SHOULD)**:

```typescript
const courseJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: course.title,
  description: course.shortDescription,
  image: course.coverImageUrl,
  provider: {
    '@type': 'Organization',
    name: 'TechNews',
  },
  offers: {
    '@type': 'Offer',
    price: String(course.price),
    priceCurrency: 'THB',
    availability: 'https://schema.org/InStock',
  },
};
```

**Meta Tags (MUST)**:
- `generateMetadata()` SSR สำหรับทุก Course page
- `description` = `course.shortDescription` (max 160 chars)
- Open Graph `image` = `course.coverImageUrl`
- Course entries ต้องอยู่ใน `sitemap.ts` พร้อม `lastModified: course.updatedAt`

---

### 9.5 UI Consistency — Blog ↔ Course

**Shared Components (MUST reuse, ห้าม re-implement)**:

| Component | ใช้ใน Blog | ใช้ใน Course |
|-----------|-----------|-------------|
| `RichTextEditor` | Article content | Course `fullDescription`, Instructor `bio` |
| `OptimizedImage` (next/image) | Article cover | Course cover, Instructor avatar |
| `Skeleton` | Article loading | Course list/detail loading |
| Admin layout + auth guard | Articles, Categories, Tags | Courses, Instructors |
| `slug.ts` util | Article slug | Course slug |
| `sanitize.ts` (DOMPurify) | Article content | Course `fullDescription` |
| `JsonLd.tsx` | NewsArticle | Course schema |
| `sitemap.ts` | Article entries | Course entries (ต่อยอด) |

**Component Location (MUST)**:
```
frontend/components/
├── ui/          # Shared UI (Button, Input, Skeleton, Pagination)
├── news/        # Blog-specific components
├── course/      # Course-specific components  ← [NEW]
└── admin/       # Admin-specific components (shared Blog + Course)
```

**กฎ**: ห้ามสร้าง Course-specific ที่ซ้ำซ้อนกับ `components/ui/` — ใช้ของเดิมก่อนเสมอ

---

### 9.6 Admin CRUD Pattern สำหรับ Course

ใช้ pattern เดียวกับ Blog module:

```typescript
// ✅ ถูกต้อง: reuse pattern เดิม
// publish/unpublish: เหมือน Article
async function publish(id: string): Promise<Course> {
  return prisma.course.update({
    where: { id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
  });
}

// ✅ ถูกต้อง: Zod validation เหมือน article validator
const createCourseSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  price: z.number().min(0),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  coverImageUrl: z.string().url(),
});
```

**Logging (MUST)**: Course admin actions (create/update/delete/publish) ต้อง log ด้วย structured logger เหมือน `articleController.ts`

---

## Governance (การกำกับดูแล)

### การแก้ไข Constitution

1. **Minor Changes** (typos, clarifications): สามารถแก้ไขได้โดยไม่ต้อง approval
2. **Major Changes** (principles, tech stack): ต้องมีการอนุมัติและบันทึกเหตุผล

### Compliance

- ทุก PR ต้องผ่าน checklist ที่ align กับ Constitution
- Code review ต้องตรวจสอบ compliance กับหลักการที่กำหนด
- Constitution นี้มีผลเหนือกว่า individual preferences

### Version Control

- ใช้ Semantic Versioning: MAJOR.MINOR.PATCH
- MAJOR: เปลี่ยนแปลง principles หรือ tech stack
- MINOR: เพิ่ม guidelines ใหม่
- PATCH: แก้ไข typos, clarifications

---

**Version**: 1.1.0 | **Ratified**: 2026-02-14 | **Last Amended**: 2026-02-20
