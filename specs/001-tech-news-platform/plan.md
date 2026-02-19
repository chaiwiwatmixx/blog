# Implementation Plan: TechNews Platform

**Branch**: `001-tech-news-platform` | **Date**: 2026-02-14 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/001-tech-news-platform/spec.md`  
**Constitution**: `.specify/memory/constitution.md`

---

## Summary

พัฒนาเว็บไซต์ข่าวและบทความเทคโนโลยี ที่มี Admin จัดการเนื้อหา และ User (ผู้อ่านทั่วไป) สามารถอ่านบทความได้โดยไม่ต้องสมัครสมาชิก เน้น SEO ดี, โหลดเร็ว, UI ทันสมัย และโครงสร้างระดับ Production

**v2 — Course Module (Display-Only)**: เพิ่ม Online Course Module สำหรับแสดงข้อมูลคอร์สเรียน Admin เพิ่ม/แก้ไข/ลบ User ดูรายละเอียด ไม่มีระบบสมัครเรียนหรือชำระเงิน

**แนวทางเทคนิค**:
- ใช้ Next.js App Router + SSR สำหรับ SEO
- Express REST API สำหรับ Backend
- Prisma ORM + PostgreSQL สำหรับ Database
- JWT httpOnly cookies สำหรับ Admin authentication

---

## Technical Context

| Item | Value |
|------|-------|
| **Language/Version** | TypeScript 5.x, Node.js 20 LTS |
| **Frontend** | Next.js 14+ (App Router) |
| **HTTP Client** | Axios |
| **Backend** | Node.js + Express 4.x |
| **Database** | PostgreSQL 15+ |
| **ORM** | Prisma 5.x |
| **Testing** | Jest + React Testing Library (Frontend), Jest + Supertest (Backend) |
| **Target Platform** | Web (Desktop + Mobile responsive) |
| **Project Type** | Web Application (Frontend + Backend) |
| **Performance Goals** | LCP < 2.5s, FCP < 1.8s, TTFB < 600ms, API < 200ms |
| **Constraints** | JS Bundle < 100KB gzipped, DB queries < 50ms |
| **Scale/Scope** | 1,000 concurrent users, 8 public pages, 10 admin pages (Blog + Course Module) |

---

## Constitution Check

*GATE: ✅ PASSED - ไม่มี violations*

| Gate | Status | Notes |
|------|:------:|-------|
| **Tech Stack Fixed** | ✅ | Next.js, Axios, Express, PostgreSQL, Prisma ตาม Constitution |
| **Separation of Concerns** | ✅ | Frontend/Backend/Database แยกชัดเจน |
| **No Direct DB Access** | ✅ | Frontend ผ่าน API เท่านั้น |
| **Server Components Default** | ✅ | ใช้ SSR สำหรับ SEO pages |
| **JWT in httpOnly Cookies** | ✅ | ไม่ใช้ localStorage |
| **Image via URL Only** | ✅ | ไม่ upload files |
| **Video YouTube Only** | ✅ | ไม่รองรับแหล่งอื่น |
| **Prisma Service Layer** | ✅ | ไม่มี SQL ใน route handlers |
| **bcrypt for Password** | ✅ | Cost factor 12 |
| **Zod Validation** | ✅ | ทุก API endpoint |

---

## Project Structure

### Documentation (this feature)

```text
specs/001-tech-news-platform/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # API contracts (OpenAPI)
│   └── api.yaml
├── checklists/          # Quality checklists
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
frontend/                          # Next.js App Router
├── app/
│   ├── (public)/                  # Public routes
│   │   ├── page.tsx               # หน้าแรก
│   │   ├── news/
│   │   │   ├── page.tsx           # รายการข่าว
│   │   │   └── [slug]/page.tsx    # อ่านบทความ
│   │   ├── category/
│   │   │   └── [slug]/page.tsx    # หมวดหมู่
│   │   ├── tag/
│   │   │   └── [slug]/page.tsx    # Tag
│   │   ├── search/page.tsx        # ผลการค้นหา
│   │   └── courses/               # [NEW] Course module
│   │       ├── page.tsx           # รายการคอร์ส
│   │       └── [slug]/page.tsx    # รายละเอียดคอร์ส
│   ├── admin/                     # Admin routes (protected)
│   │   ├── layout.tsx             # Auth check
│   │   ├── page.tsx               # Dashboard
│   │   ├── login/page.tsx         # Login
│   │   ├── articles/
│   │   │   ├── page.tsx           # Article list
│   │   │   ├── new/page.tsx       # Create
│   │   │   └── [id]/edit/page.tsx # Edit
│   │   ├── categories/page.tsx    # Category management
│   │   ├── tags/page.tsx          # Tag management
│   │   ├── courses/               # [NEW] Course management
│   │   │   ├── page.tsx           # Course list
│   │   │   ├── new/page.tsx       # Create course
│   │   │   └── [id]/edit/page.tsx # Edit course
│   │   └── instructors/page.tsx   # [NEW] Instructor management
│   ├── api/                       # BFF routes (auth cookies)
│   ├── layout.tsx
│   ├── not-found.tsx              # 404
│   ├── sitemap.ts                 # Auto sitemap
│   └── robots.ts                  # Robots.txt
├── components/
│   ├── ui/                        # Reusable UI
│   ├── news/                      # News components
│   └── admin/                     # Admin components
├── lib/
│   ├── api.ts                     # Axios instance
│   ├── utils.ts
│   └── constants.ts
├── hooks/
├── types/                         # Shared types
└── public/

backend/                           # Express API
├── src/
│   ├── routes/
│   │   ├── index.ts
│   │   ├── articles.ts
│   │   ├── categories.ts
│   │   ├── tags.ts
│   │   ├── auth.ts
│   │   ├── courses.ts             # [NEW] Course admin API
│   │   ├── instructors.ts         # [NEW] Instructor admin API
│   │   └── public.ts              # Public API (articles, courses, search)
│   ├── controllers/
│   │   ├── articleController.ts
│   │   ├── categoryController.ts
│   │   ├── tagController.ts
│   │   ├── authController.ts
│   │   ├── courseController.ts    # [NEW]
│   │   ├── instructorController.ts # [NEW]
│   │   └── publicController.ts
│   ├── services/
│   │   ├── articleService.ts
│   │   ├── categoryService.ts
│   │   ├── tagService.ts
│   │   ├── authService.ts
│   │   ├── searchService.ts
│   │   ├── courseService.ts       # [NEW]
│   │   └── instructorService.ts   # [NEW]
│   ├── middlewares/
│   │   ├── auth.ts
│   │   ├── validate.ts
│   │   ├── rateLimiter.ts
│   │   └── errorHandler.ts
│   ├── validators/                # Zod schemas
│   │   ├── article.ts
│   │   ├── category.ts
│   │   ├── auth.ts
│   │   └── course.ts              # [NEW]
│   ├── utils/
│   │   ├── slug.ts
│   │   ├── jwt.ts
│   │   └── sanitize.ts
│   ├── types/
│   └── app.ts
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
└── tests/
    ├── unit/
    └── integration/

shared/                            # Shared types (optional)
└── types/
    └── index.ts
```

**Structure Decision**: Web Application structure ตาม Constitution โดยแยก `frontend/` (Next.js) และ `backend/` (Express) อย่างชัดเจน

---

## Development Phases

### Phase 1: MVP Foundation (สัปดาห์ที่ 1-2)

**เป้าหมาย**: Admin สามารถสร้างและเผยแพร่บทความได้ User สามารถอ่านบทความได้

| ลำดับ | งาน | Layer | Dependencies |
|:-----:|-----|-------|--------------|
| 1.1 | Setup monorepo + dependencies | All | - |
| 1.2 | Database schema + migrations | Backend | 1.1 |
| 1.3 | Prisma setup + seed data | Backend | 1.2 |
| 1.4 | Auth service (JWT + bcrypt) | Backend | 1.3 |
| 1.5 | Auth API endpoints | Backend | 1.4 |
| 1.6 | Category CRUD API | Backend | 1.3 |
| 1.7 | Article CRUD API | Backend | 1.6 |
| 1.8 | Public articles API | Backend | 1.7 |
| 1.9 | Frontend project setup | Frontend | 1.1 |
| 1.10 | Admin login page | Frontend | 1.5, 1.9 |
| 1.11 | Admin dashboard layout | Frontend | 1.10 |
| 1.12 | Article editor + Rich Text | Frontend | 1.11 |
| 1.13 | Public homepage | Frontend | 1.8 |
| 1.14 | Article detail page | Frontend | 1.8 |

### Phase 2: Core Features (สัปดาห์ที่ 3-4)

**เป้าหมาย**: ครบทุก functional requirements หลัก

| ลำดับ | งาน | Layer | Dependencies |
|:-----:|-----|-------|--------------|
| 2.1 | Tag CRUD API | Backend | 1.7 |
| 2.2 | Search API | Backend | 1.8 |
| 2.3 | Recommendation API | Backend | 1.8 |
| 2.4 | View counter API | Backend | 1.8 |
| 2.5 | Category management page | Frontend | 1.6 |
| 2.6 | Tag management page | Frontend | 2.1 |
| 2.7 | Article list + filter page | Frontend | 1.7 |
| 2.8 | Search results page | Frontend | 2.2 |
| 2.9 | Category archive page | Frontend | 1.8 |
| 2.10 | Tag archive page | Frontend | 2.1 |
| 2.11 | Related articles component | Frontend | 2.3 |
| 2.12 | Popular articles component | Frontend | 2.4 |

### Phase 3: SEO & Performance (สัปดาห์ที่ 5)

**เป้าหมาย**: ผ่าน Core Web Vitals และ SEO ready

| ลำดับ | งาน | Layer | Dependencies |
|:-----:|-----|-------|--------------|
| 3.1 | Dynamic meta tags | Frontend | 2.* |
| 3.2 | JSON-LD structured data | Frontend | 3.1 |
| 3.3 | Auto sitemap generation | Frontend | 3.1 |
| 3.4 | robots.txt | Frontend | 3.3 |
| 3.5 | Image optimization + lazy load | Frontend | 2.* |
| 3.6 | Cache headers (Backend) | Backend | 2.* |
| 3.7 | ISR configuration | Frontend | 3.6 |
| 3.8 | Bundle optimization | Frontend | 3.7 |

### Phase 4: Security & Polish (สัปดาห์ที่ 6)

**เป้าหมาย**: Production-ready security และ UX polish

| ลำดับ | งาน | Layer | Dependencies |
|:-----:|-----|-------|--------------|
| 4.1 | Rate limiting | Backend | 2.* |
| 4.2 | Security headers (Helmet) | Backend | 4.1 |
| 4.3 | Input sanitization (DOMPurify) | Backend | 4.2 |
| 4.4 | Error boundaries | Frontend | 3.* |
| 4.5 | Loading skeletons | Frontend | 3.* |
| 4.6 | 404 page | Frontend | 3.* |
| 4.7 | Responsive fine-tuning | Frontend | 4.* |
| 4.8 | Structured logging | Backend | 4.* |

---

### Phase 5: Course Module — Database & API (สัปดาห์ที่ 7–8)

**เป้าหมาย**: Admin บริหารจัดการ Course/Section/Lesson ได้ผ่าน API; User เรียกดูข้อมูลคอร์สได้

> **Shared กับ Blog**: `slug.ts` util, status pattern (Draft/Published), image URL via URL-only, `requireAdmin` middleware, Zod validation pattern, DOMPurify sanitize, API response format `SuccessResponse<T>`

| ลำดับ | งาน | Layer | Dependencies | Shared? |
|:-----:|-----|-------|--------------|:-------:|
| 5.1 | Course DB schema: `Instructor`, `Course`, `CourseSection`, `CourseLesson`, `CourseLearnItem`, `CourseAudience` | Backend | Phase 4 ✅ | — |
| 5.2 | Prisma migration + seed data (ตัวอย่าง course) | Backend | 5.1 | — |
| 5.3 | Admin: Instructor CRUD API | Backend | 5.2 | slug util, image URL |
| 5.4 | Admin: Course CRUD API (create/update/delete/publish/unpublish) | Backend | 5.3 | ✅ slug util, status pattern |
| 5.5 | Admin: Section & Lesson CRUD + Reorder API | Backend | 5.4 | — |
| 5.6 | Public: Course list API (paginated, search by name, filter level/price) | Backend | 5.4 | — |
| 5.7 | Public: Course detail API (sections + lessons + instructor included) | Backend | 5.4 | — |
| 5.8 | Public: Related courses API (same level or latest 3–4) | Backend | 5.6 | — |

**Data Model Concept**:
```
Instructor      { id, name, bio, avatarUrl, createdAt, updatedAt }
Course          { id, title, slug*, shortDescription, fullDescription, price, level,
                  totalDuration, coverImageUrl, instructorId, status, publishedAt,
                  sortOrder, createdAt, updatedAt }
CourseSection   { id, courseId, title, order, createdAt, updatedAt }
CourseLesson    { id, sectionId, title, durationMinutes, description, order }
CourseLearnItem { id, courseId, text, order }
CourseAudience  { id, courseId, text, order }
```
> `slug*` unique ใน `Course` table เท่านั้น — ไม่ conflict กับ Article slug

---

### Phase 6: Course Module — Admin UI (สัปดาห์ที่ 9–10)

**เป้าหมาย**: Admin จัดการ Course ผ่าน UI ที่ใช้งานง่าย

> **Shared กับ Blog**: Admin layout + auth guard, `RichTextEditor` component, image URL input, slug input auto-generate, publish/unpublish action pattern, Skeleton loading

| ลำดับ | งาน | Layer | Dependencies | Shared? |
|:-----:|-----|-------|--------------|:-------:|
| 6.1 | Instructor management page (list + create + edit) | Frontend | 5.3 | ✅ admin layout, image URL input |
| 6.2 | Course list page — table + status badge + actions | Frontend | 5.4 | ✅ admin layout, status pattern |
| 6.3 | Course form — ข้อมูลพื้นฐาน (title, slug, shortDesc, coverImage, price, level, duration) | Frontend | 5.4 | ✅ slug util UI, image URL input |
| 6.4 | Course form — Rich Text `fullDescription` | Frontend | 6.3 | ✅ RichTextEditor (Blog) |
| 6.5 | Course form — Dynamic list: What you will learn | Frontend | 6.3 | — |
| 6.6 | Course form — Dynamic list: Target Audience + Prerequisites | Frontend | 6.3 | — |
| 6.7 | Curriculum editor — Section + Lesson nested (reorder ด้วย up/down buttons) | Frontend | 5.5, 6.3 | — |
| 6.8 | Course publish/unpublish actions | Frontend | 5.4 | ✅ publish pattern (Blog) |
| 6.9 | Instructor selector ใน Course form | Frontend | 6.1, 6.3 | — |

---

### Phase 7: Course Module — Public UI (สัปดาห์ที่ 11)

**เป้าหมาย**: User ดูรายการและรายละเอียดคอร์สได้ครบถ้วน

> **Shared กับ Blog**: Next.js SSR pattern, `next/image`, loading skeleton, error boundary, shared layout/navigation

| ลำดับ | งาน | Layer | Dependencies | Shared? |
|:-----:|-----|-------|--------------|:-------:|
| 7.1 | Course list page (SSR) — card grid + pagination | Frontend | 5.6 | ✅ SSR pattern, skeleton |
| 7.2 | `CourseCard` component — cover, title, price, level, duration, CTA button | Frontend | 7.1 | ✅ next/image |
| 7.3 | Course search input + filter UI (level, ฟรี/เสียเงิน) — Client Component | Frontend | 5.6 | — |
| 7.4 | Course detail page (SSR) — cover, title, ราคา, instructor | Frontend | 5.7 | ✅ SSR pattern, next/image |
| 7.5 | Curriculum accordion — Section/Lesson + duration display | Frontend | 7.4 | — |
| 7.6 | What you will learn + Target Audience + Prerequisites sections | Frontend | 7.4 | — |
| 7.7 | Instructor profile section — avatar, name, bio | Frontend | 7.4 | ✅ next/image |
| 7.8 | Related courses section (3–4 รายการ) | Frontend | 5.8, 7.2 | ✅ CourseCard |

---

### Phase 8: Course Module — SEO & Polish (สัปดาห์ที่ 12)

**เป้าหมาย**: Course pages พร้อม Production — SEO, performance, error handling

> **Shared กับ Blog**: `generateMetadata()` pattern, `sitemap.ts` (ต่อยอด), `robots.ts`, skeleton components, error boundary pattern, structured logging

| ลำดับ | งาน | Layer | Dependencies | Shared? |
|:-----:|-----|-------|--------------|:-------:|
| 8.1 | Dynamic meta tags สำหรับ `/courses` และ `/courses/[slug]` | Frontend | 7.* | ✅ generateMetadata (Blog) |
| 8.2 | JSON-LD `@type: Course` schema markup | Frontend | 8.1 | — |
| 8.3 | อัปเดต `sitemap.ts` เพิ่ม course entries | Frontend | 7.* | ✅ sitemap.ts (Blog) |
| 8.4 | อัปเดต `robots.ts` — block `/admin/courses`, `/admin/instructors` | Frontend | 8.3 | ✅ robots.ts (Blog) |
| 8.5 | Loading skeletons สำหรับ Course list + detail | Frontend | 7.* | ✅ skeleton pattern (Blog) |
| 8.6 | Error boundaries + 404 handling สำหรับ `/courses/[slug]` | Frontend | 7.* | ✅ error boundary (Blog) |
| 8.7 | Admin logging: course create/update/delete/publish | Backend | 6.* | ✅ structured logging (Blog) |

---

## API Layer Design

### Endpoint Structure

```
/api/v1/
├── /auth
│   ├── POST /login              # Admin login
│   ├── POST /logout             # Admin logout
│   └── GET  /me                 # Get current admin
│
├── /admin                       # Protected endpoints
│   ├── /articles
│   │   ├── GET    /             # List all (paginated)
│   │   ├── POST   /             # Create
│   │   ├── GET    /:id          # Get by ID
│   │   ├── PUT    /:id          # Update
│   │   ├── DELETE /:id          # Delete
│   │   ├── POST   /:id/publish  # Publish
│   │   └── POST   /:id/unpublish# Unpublish
│   │
│   ├── /categories
│   │   ├── GET    /             # List all
│   │   ├── POST   /             # Create
│   │   ├── PUT    /:id          # Update
│   │   └── DELETE /:id          # Delete
│   │
│   ├── /tags
│   │   ├── GET    /             # List all
│   │   ├── POST   /             # Create
│   │   ├── PUT    /:id          # Update
│   │   └── DELETE /:id          # Delete
│   │
│   ├── /instructors             # [NEW] Instructor management
│   │   ├── GET    /             # List all
│   │   ├── POST   /             # Create
│   │   ├── PUT    /:id          # Update
│   │   └── DELETE /:id          # Delete
│   │
│   └── /courses                 # [NEW] Course management
│       ├── GET    /             # List all (paginated)
│       ├── POST   /             # Create
│       ├── GET    /:id          # Get by ID
│       ├── PUT    /:id          # Update
│       ├── DELETE /:id          # Delete (soft)
│       ├── POST   /:id/publish  # Publish
│       ├── POST   /:id/unpublish# Unpublish
│       ├── GET    /:id/sections              # List sections
│       ├── POST   /:id/sections              # Add section
│       ├── PUT    /:id/sections/:sid         # Update section
│       ├── DELETE /:id/sections/:sid         # Delete section
│       ├── POST   /:id/sections/reorder      # Reorder sections
│       ├── POST   /:id/sections/:sid/lessons # Add lesson
│       ├── PUT    /:id/sections/:sid/lessons/:lid  # Update lesson
│       ├── DELETE /:id/sections/:sid/lessons/:lid  # Delete lesson
│       └── POST   /:id/sections/:sid/lessons/reorder # Reorder lessons
│
└── /public                      # Public endpoints
    ├── /articles
    │   ├── GET /                # Published articles (paginated)
    │   ├── GET /:slug           # Get by slug
    │   ├── POST /:slug/view     # Increment view count
    │   └── GET /:slug/related   # Related articles
    │
    ├── /categories
    │   ├── GET /                # All categories
    │   └── GET /:slug/articles  # Articles in category
    │
    ├── /tags
    │   ├── GET /                # All tags
    │   └── GET /:slug/articles  # Articles with tag
    │
    ├── /search
    │   └── GET ?q=&page=&limit= # Search articles
    │
    ├── /home
    │   ├── GET /featured        # Featured articles
    │   ├── GET /latest          # Latest articles
    │   └── GET /popular         # Popular articles
    │
    └── /courses                 # [NEW] Public course endpoints
        ├── GET /                # Published courses (paginated, ?q=&level=&free=)
        ├── GET /:slug           # Course detail (sections + lessons + instructor)
        └── GET /:slug/related   # Related courses (same level / latest 3-4)
```

### Response Format (ตาม Constitution)

```typescript
// Success
{
  "success": true,
  "data": T,
  "meta": { "page": 1, "limit": 10, "total": 100 }
}

// Error
{
  "success": false,
  "error": {
    "code": "ARTICLE_NOT_FOUND",
    "message": "ไม่พบบทความที่ต้องการ"
  }
}
```

---

## SEO Strategy

### ตั้งแต่เริ่มต้น (Day 1)

| Item | Implementation |
|------|----------------|
| **URL Structure** | `/news/{slug}`, `/category/{slug}`, `/tag/{slug}`, `/courses/{slug}` |
| **Server Rendering** | Next.js SSR สำหรับทุก public pages |
| **Meta Tags** | `generateMetadata()` ใน Next.js App Router |
| **Canonical URLs** | ทุกหน้าต้องมี canonical |

### Phase 3 SEO Tasks

| Item | Implementation |
|------|----------------|
| **JSON-LD** | `NewsArticle`, `WebSite`, `BreadcrumbList`, `Course` (Phase 8) |
| **Sitemap** | `app/sitemap.ts` auto-generate (Blog + Course entries) |
| **Robots** | `app/robots.ts` block /admin |
| **Open Graph** | Dynamic images + descriptions |

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|:-----------:|:------:|------------|
| **Rich Text Editor complexity** | Medium | High | ใช้ library พร้อมใช้ (Tiptap/Slate) |
| **Image URL validation ล้มเหลว** | Low | Medium | Client-side preview + fallback placeholder |
| **YouTube URL format เปลี่ยน** | Low | Low | Regex patterns + graceful fallback |
| **JWT token หมดอายุ mid-session** | Medium | Medium | Refresh token + auto-redirect |
| **Search performance ช้า** | Medium | High | Database indexing + pagination |
| **SEO meta tags ไม่ถูกต้อง** | Low | High | E2E tests + Lighthouse CI |

### Course Module — Risks เพิ่มเติม

| Risk | Probability | Impact | Mitigation |
|------|:-----------:|:------:|------------|
| **Nested ordering ซับซ้อน** (Section order + Lesson order) | High | High | เริ่มด้วย up/down buttons ก่อน; drag-and-drop เป็น future enhancement |
| **N+1 Query: Course → Sections → Lessons** | High | High | ใช้ Prisma `include` อย่างระมัดระวัง; index `courseId`, `sectionId`, `order` |
| **Large payload ใน Course detail** | Medium | Medium | select เฉพาะ fields ที่จำเป็น; แยก list API (ไม่ include lessons) กับ detail API |
| **Multi-section form UX ซับซ้อน** | Medium | Medium | แบ่งเป็น tabs (Basic Info / Curriculum / Details); validate ทีละ tab |
| **Slug uniqueness scope** | Low | Low | Course slug unique ใน `Course` table เท่านั้น — ไม่ conflict กับ Article slug |
| **Rich text หลาย fields** (description + instructor bio) | Low | Medium | reuse `RichTextEditor` เดิม; ตั้ง height/toolbar configuration แยกกัน |

---

## Technical Debt Prevention

### Strategies

1. **TypeScript Strict Mode**
   - เปิด `strict: true` ตั้งแต่วันแรก
   - ห้ามใช้ `any` (ใช้ `unknown` แทน)

2. **Consistent Code Style**
   - ESLint + Prettier ตั้งค่าเดียวกัน
   - Pre-commit hooks (Husky + lint-staged)

3. **API Contract First**
   - สร้าง OpenAPI spec ก่อน implement
   - Generate types จาก API spec

4. **Database Migrations**
   - ห้าม manual schema changes
   - ใช้ Prisma migrations เท่านั้น

5. **Testing from Start**
   - Unit tests สำหรับ services
   - Integration tests สำหรับ API
   - E2E tests สำหรับ critical paths

6. **Documentation**
   - README ทุก folder หลัก
   - JSDoc สำหรับ public functions
   - Storybook สำหรับ UI components (optional)

---

## Milestones

| Milestone | Phases | ผลลัพธ์ที่คาดหวัง |
|-----------|--------|-------------------|
| **M1: Blog MVP** | Phase 1–2 | Admin publish บทความได้, User อ่านได้ |
| **M2: Blog Production** | Phase 3–4 | SEO ✅, Security ✅, Performance ✅ |
| **M3: Course DB & API** | Phase 5 | Course CRUD + Public endpoints พร้อม |
| **M4: Course Admin UI** | Phase 6 | Admin เพิ่ม/แก้ไข/ลบ Course + Curriculum ได้ |
| **M5: Course Public UI** | Phase 7 | User ดูรายการและรายละเอียดคอร์สได้ |
| **M6: Course MVP Complete** | Phase 8 | SEO `/courses/slug` + schema markup + sitemap ✅ |

---

## Next Steps

1. **Phase 0**: สร้าง `research.md` (Best practices research)
2. **Phase 1**: สร้าง `data-model.md`, `contracts/`, `quickstart.md`
3. **Run**: `/speckit.tasks` เพื่อสร้าง task list (รวม Course Module Phase 5–8)

---

## Complexity Tracking

> ✅ ไม่มี Constitution violations - ไม่ต้องกรอกส่วนนี้
