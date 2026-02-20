# Tasks: TechNews Platform

**Branch**: `001-tech-news-platform`  
**Input**: Design documents from `/specs/001-tech-news-platform/`  
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, contracts/api.yaml ✅

---

## Task Format

```
- [ ] [TaskID] [P?] [Category] รายละเอียดพร้อม file path
```

- **[P]**: ทำพร้อมกันได้ (ไฟล์ต่างกัน ไม่มี dependencies)
- **[Category]**: หมวดของ task (DB, API, AUTH, BLOG, FE, ADMIN, SEO, PERF, SEC)

---

## User Stories Mapping

| Story | Priority | Description | MVP |
|:-----:|:--------:|-------------|:---:|
| US1 | P1 | อ่านบทความ | ✅ |
| US2 | P1 | ค้นหาบทความ | ✅ |
| US3 | P1 | Admin สร้างบทความ | ✅ |
| US4 | P2 | Admin จัดการหมวดหมู่ | |
| US5 | P2 | ดูบทความตามหมวดหมู่ | |
| US6 | P1 | Admin Login | ✅ |
| US7 | P1 | **[Course]** Admin เพิ่ม/แก้ไข/ลบ Course + Curriculum | ✅ |
| US8 | P1 | **[Course]** User ดูรายการ และรายละเอียด Course | ✅ |
| US9 | P1 | **[Course]** User ค้นหา/กรอง Course | ✅ |

---

## Phase 1: Setup (โครงสร้างโปรเจกต์)

**เป้าหมาย**: ตั้งค่าโปรเจกต์พื้นฐานทั้ง Frontend และ Backend

### 1.1 Project Initialization

- [x] T001 สร้างโครงสร้าง monorepo ตาม plan.md (frontend/, backend/, shared/)
- [x] T002 [P] ตั้งค่า backend/package.json พร้อม dependencies (express, prisma, zod, bcrypt, jose)
- [x] T003 [P] ตั้งค่า frontend/package.json พร้อม dependencies (next, axios, @tiptap/react)
- [x] T004 [P] สร้าง shared/types/index.ts สำหรับ shared TypeScript types
- [x] T005 [P] ตั้งค่า ESLint + Prettier สำหรับ backend ใน backend/.eslintrc.js
- [x] T006 [P] ตั้งค่า ESLint + Prettier สำหรับ frontend ใน frontend/.eslintrc.js
- [x] T007 [P] สร้าง backend/.env.example และ frontend/.env.example
- [x] T008 สร้าง root package.json สำหรับ workspace scripts

**Checkpoint**: โปรเจกต์พร้อม run `pnpm install`

---

## Phase 2: Database (ฐานข้อมูล)

**เป้าหมาย**: Database schema และ Prisma setup พร้อมใช้งาน

### 2.1 Prisma Setup

- [x] T009 [DB] สร้าง backend/prisma/schema.prisma ตาม data-model.md
- [x] T010 [DB] เพิ่ม Admin model ใน schema.prisma
- [x] T011 [P] [DB] เพิ่ม Category model ใน schema.prisma
- [x] T012 [P] [DB] เพิ่ม Tag model ใน schema.prisma
- [x] T013 [DB] เพิ่ม Article model พร้อม relations ใน schema.prisma
- [x] T014 [DB] เพิ่ม ArticleTag join table ใน schema.prisma
- [x] T015 [DB] เพิ่ม indexes สำหรับ performance ใน schema.prisma

### 2.2 Migrations & Seed

- [x] T016 [DB] รัน prisma migrate dev สร้าง initial migration
- [x] T017 [DB] สร้าง backend/prisma/seed.ts พร้อม default admin user
- [x] T018 [DB] เพิ่ม seed data สำหรับ categories ใน seed.ts
- [x] T019 [DB] เพิ่ม seed data สำหรับ tags ใน seed.ts
- [x] T020 [DB] ทดสอบ seed script ว่าทำงานถูกต้อง

**Checkpoint**: Database พร้อมใช้งาน รัน `pnpm prisma studio` ดูข้อมูลได้

---

## Phase 3: Backend API - Core Setup

**เป้าหมาย**: Express app structure พร้อมใช้งาน

### 3.1 Express App Setup

- [x] T021 [API] สร้าง backend/src/app.ts พร้อม Express setup และ middleware
- [x] T022 [P] [API] สร้าง backend/src/middlewares/errorHandler.ts
- [x] T023 [P] [API] สร้าง backend/src/middlewares/validate.ts สำหรับ Zod validation
- [x] T024 [P] [API] สร้าง backend/src/utils/response.ts สำหรับ standard response format
- [x] T025 [P] [API] สร้าง backend/src/types/index.ts สำหรับ TypeScript types
- [x] T026 [API] สร้าง backend/src/routes/index.ts route aggregator
- [x] T027 [API] ทดสอบ health check endpoint GET /api/v1/health

**Checkpoint**: Backend server รันได้ที่ port 3001

---

## Phase 4: Admin Auth (ระบบ Authentication) 🎯 MVP

**เป้าหมาย**: Admin สามารถ Login/Logout ได้

**User Story**: US6 - Admin Login

### 4.1 Auth Utilities

- [x] T028 [P] [AUTH] สร้าง backend/src/utils/jwt.ts สำหรับ JWT functions (jose)
- [x] T029 [P] [AUTH] สร้าง backend/src/utils/password.ts สำหรับ bcrypt functions
- [x] T030 [P] [AUTH] สร้าง backend/src/validators/auth.ts สำหรับ login schema (Zod)

### 4.2 Auth Service & Controller

- [x] T031 [AUTH] สร้าง backend/src/services/authService.ts
  - login(email, password) → token
  - validateToken(token) → admin
  - logout()
- [x] T032 [AUTH] สร้าง backend/src/controllers/authController.ts
  - POST /login
  - POST /logout
  - GET /me

### 4.3 Auth Middleware & Routes

- [x] T033 [AUTH] สร้าง backend/src/middlewares/auth.ts (requireAdmin middleware)
- [x] T034 [AUTH] สร้าง backend/src/routes/auth.ts
- [x] T035 [AUTH] ลงทะเบียน auth routes ใน routes/index.ts

### 4.4 Rate Limiting

- [x] T036 [AUTH] สร้าง backend/src/middlewares/rateLimiter.ts (5 attempts / 15 min)
- [x] T037 [AUTH] Apply rate limiter ให้ login endpoint

**Checkpoint**: ทดสอบ Login/Logout ผ่าน cURL ได้

---

## Phase 5: Blog Management API 🎯 MVP

**เป้าหมาย**: Admin CRUD บทความได้ครบ

**User Story**: US3 - Admin สร้างบทความ

### 5.1 Article Validators

- [x] T038 [P] [BLOG] สร้าง backend/src/validators/article.ts
  - createArticleSchema
  - updateArticleSchema
- [x] T039 [P] [BLOG] สร้าง backend/src/utils/slug.ts (slugify function)
- [x] T040 [P] [BLOG] สร้าง backend/src/utils/sanitize.ts (DOMPurify)
- [x] T041 [P] [BLOG] สร้าง backend/src/utils/youtube.ts (extract video ID)

### 5.2 Article Service

- [x] T042 [BLOG] สร้าง backend/src/services/articleService.ts
  - create(data, authorId)
  - findById(id)
  - findBySlug(slug)
  - update(id, data)
  - delete(id)
  - publish(id)
  - unpublish(id)
  - list(filters, pagination)

### 5.3 Article Controller & Routes

- [x] T043 [BLOG] สร้าง backend/src/controllers/articleController.ts
  - GET /admin/articles (list)
  - POST /admin/articles (create)
  - GET /admin/articles/:id (get)
  - PUT /admin/articles/:id (update)
  - DELETE /admin/articles/:id (delete)
  - POST /admin/articles/:id/publish
  - POST /admin/articles/:id/unpublish
- [x] T044 [BLOG] สร้าง backend/src/routes/articles.ts (admin routes)
- [x] T045 [BLOG] ลงทะเบียน articles routes ใน routes/index.ts

### 5.4 Category API (for Article Creation)

- [x] T046 [P] [BLOG] สร้าง backend/src/validators/category.ts
- [x] T047 [BLOG] สร้าง backend/src/services/categoryService.ts
  - create(data), findAll(), findById(id), update(id, data), delete(id)
- [x] T048 [BLOG] สร้าง backend/src/controllers/categoryController.ts
- [x] T049 [BLOG] สร้าง backend/src/routes/categories.ts
- [x] T050 [BLOG] ลงทะเบียน categories routes ใน routes/index.ts

### 5.5 Tag API

- [x] T051 [P] [BLOG] สร้าง backend/src/validators/tag.ts
- [x] T052 [BLOG] สร้าง backend/src/services/tagService.ts
- [x] T053 [BLOG] สร้าง backend/src/controllers/tagController.ts
- [x] T054 [BLOG] สร้าง backend/src/routes/tags.ts
- [x] T055 [BLOG] ลงทะเบียน tags routes ใน routes/index.ts

**Checkpoint**: ทดสอบ Article CRUD ผ่าน cURL ได้

---

## Phase 6: Public API 🎯 MVP

**เป้าหมาย**: API สำหรับหน้าเว็บสาธารณะ

**User Story**: US1 - อ่านบทความ, US2 - ค้นหาบทความ

### 6.1 Public Article API

- [x] T056 [API] สร้าง backend/src/services/publicService.ts
  - getPublishedArticles(pagination, sort)
  - getArticleBySlug(slug)
  - incrementViews(slug)
  - getRelatedArticles(slug, limit)
  - getFeaturedArticles(limit)
  - getLatestArticles(limit)
  - getPopularArticles(limit)
- [x] T057 [API] สร้าง backend/src/controllers/publicController.ts
- [x] T058 [API] สร้าง backend/src/routes/public.ts

### 6.2 Search API

- [x] T059 [API] สร้าง backend/src/services/searchService.ts
  - search(query, pagination) → articles with relevance
- [x] T060 [API] เพิ่ม search endpoint ใน publicController.ts
  - GET /public/search?q=&page=&limit=

### 6.3 Category & Tag Public API

- [x] T061 [API] เพิ่ม public category endpoints ใน publicController.ts
   - GET /public/categories
   - GET /public/categories/:slug/articles
- [x] T062 [API] เพิ่ม public tag endpoints ใน publicController.ts
   - GET /public/tags
   - GET /public/tags/:slug/articles
- [x] T063 [API] ลงทะเบียน public routes ใน routes/index.ts

**Checkpoint**: ทดสอบ Public API ผ่าน cURL ได้

---

## Phase 7: Frontend Setup

**เป้าหมาย**: Next.js project structure พร้อมใช้งาน

### 7.1 Next.js Configuration

- [x] T064 [FE] สร้าง frontend/next.config.js พร้อม image domains config
- [x] T065 [P] [FE] สร้าง frontend/tailwind.config.js
- [x] T066 [P] [FE] สร้าง frontend/app/globals.css พร้อม Tailwind imports
- [x] T067 [FE] สร้าง frontend/app/layout.tsx (root layout)

### 7.2 API Client & Utilities

- [x] T068 [FE] สร้าง frontend/lib/api.ts (Axios instance)
- [x] T069 [P] [FE] สร้าง frontend/lib/utils.ts (utility functions)
- [x] T070 [P] [FE] สร้าง frontend/lib/constants.ts
- [x] T071 [FE] สร้าง frontend/types/index.ts (TypeScript types)

### 7.3 UI Components

- [x] T072 [P] [FE] สร้าง frontend/components/ui/Button.tsx
- [x] T073 [P] [FE] สร้าง frontend/components/ui/Input.tsx
- [x] T074 [P] [FE] สร้าง frontend/components/ui/Card.tsx
- [x] T075 [P] [FE] สร้าง frontend/components/ui/Skeleton.tsx
- [x] T076 [P] [FE] สร้าง frontend/components/ui/Pagination.tsx

**Checkpoint**: Frontend dev server รันได้ที่ port 3000

---

## Phase 8: Frontend Public Pages 🎯 MVP

**เป้าหมาย**: User สามารถอ่านบทความได้

**User Story**: US1 - อ่านบทความ

### 8.1 Layout Components

- [x] T077 [FE] สร้าง frontend/components/news/Header.tsx (Logo, Nav, Search)
- [x] T078 [P] [FE] สร้าง frontend/components/news/Footer.tsx
- [x] T079 [FE] สร้าง frontend/app/(public)/layout.tsx

### 8.2 Article Components

- [x] T080 [P] [FE] สร้าง frontend/components/news/ArticleCard.tsx
- [x] T081 [P] [FE] สร้าง frontend/components/news/ArticleGrid.tsx
- [x] T082 [P] [FE] สร้าง frontend/components/news/ArticleContent.tsx (render HTML)
- [x] T083 [P] [FE] สร้าง frontend/components/news/YouTubeEmbed.tsx
- [x] T084 [P] [FE] สร้าง frontend/components/news/RelatedArticles.tsx
- [x] T085 [P] [FE] สร้าง frontend/components/news/Breadcrumb.tsx

### 8.3 Homepage

- [x] T086 [FE] สร้าง frontend/app/(public)/page.tsx (Homepage)
  - Hero section (featured articles)
  - Latest articles grid
  - Popular articles sidebar/section
  - Category links

### 8.4 Article Detail Page

- [x] T087 [FE] สร้าง frontend/app/(public)/news/[slug]/page.tsx
  - Breadcrumb
  - Article header (title, date, category, tags)
  - Featured image
  - Article content
  - YouTube video (if exists)
  - Related articles
- [x] T088 [FE] เพิ่ม view counter call ใน article detail page

### 8.5 Article List Page

- [x] T089 [FE] สร้าง frontend/app/(public)/news/page.tsx (All articles)

**Checkpoint**: User สามารถเปิดหน้าแรกและอ่านบทความได้

---

## Phase 9: Search & Category Pages

**เป้าหมาย**: User ค้นหาและดูบทความตามหมวดหมู่ได้

**User Story**: US2 - ค้นหาบทความ, US5 - ดูบทความตามหมวดหมู่

### 9.1 Search

- [x] T090 [FE] สร้าง frontend/components/news/SearchBox.tsx
- [x] T091 [FE] สร้าง frontend/app/(public)/search/page.tsx
  - Search results list
  - No results message
  - Pagination

### 9.2 Category Page

- [x] T092 [FE] สร้าง frontend/app/(public)/category/[slug]/page.tsx
  - Category title & description
  - Articles in category
  - Pagination

### 9.3 Tag Page

- [x] T093 [FE] สร้าง frontend/app/(public)/tag/[slug]/page.tsx
  - Tag title
  - Articles with tag
  - Pagination

**Checkpoint**: Search และ Category filtering ทำงานได้

---

## Phase 10: Admin Panel 🎯 MVP

**เป้าหมาย**: Admin สามารถ Login และจัดการบทความได้

**User Story**: US3 - Admin สร้างบทความ, US6 - Admin Login

### 10.1 Admin Auth

- [x] T094 [ADMIN] สร้าง frontend/app/admin/login/page.tsx (Login form)
- [x] T095 [ADMIN] สร้าง frontend/lib/auth.ts (auth helpers)
- [x] T096 [ADMIN] สร้าง frontend/app/admin/layout.tsx (auth check + sidebar)
- [x] T097 [P] [ADMIN] สร้าง frontend/components/admin/Sidebar.tsx
- [x] T098 [P] [ADMIN] สร้าง frontend/components/admin/Header.tsx

### 10.2 Dashboard

- [x] T099 [ADMIN] สร้าง frontend/app/admin/page.tsx (Dashboard)
  - Statistics cards (total articles, views, categories, tags)
  - Recent articles list
  - Quick actions

### 10.3 Article Management

- [x] T100 [ADMIN] สร้าง frontend/app/admin/articles/page.tsx (Article list)
  - Filter by status, category
  - Search
  - Table with actions (edit, delete, publish/unpublish)
  - Pagination

### 10.4 Article Editor

- [x] T101 [ADMIN] สร้าง frontend/components/admin/RichTextEditor.tsx (Tiptap)
- [x] T102 [ADMIN] สร้าง frontend/components/admin/ArticleForm.tsx
  - Title, Slug, Excerpt fields
  - Category dropdown
  - Tags multiselect
  - Image URL input with preview
  - YouTube URL input with preview
  - Rich text editor
- [x] T103 [ADMIN] สร้าง frontend/app/admin/articles/new/page.tsx (Create)
- [x] T104 [ADMIN] สร้าง frontend/app/admin/articles/[id]/edit/page.tsx (Edit)

### 10.5 Preview

- [x] T105 [ADMIN] สร้าง frontend/components/admin/ArticlePreview.tsx

**Checkpoint**: Admin สามารถ Login และสร้าง/แก้ไขบทความได้

---

## Phase 11: Admin Category & Tag Management

**เป้าหมาย**: Admin จัดการหมวดหมู่และ Tags ได้

**User Story**: US4 - Admin จัดการหมวดหมู่

### 11.1 Category Management

- [x] T106 [ADMIN] สร้าง frontend/app/admin/categories/page.tsx
  - Create form
  - Category list table
  - Edit/Delete actions
  - Prevent delete if has articles

### 11.2 Tag Management

- [x] T107 [ADMIN] สร้าง frontend/app/admin/tags/page.tsx
  - Create form
  - Tag list table
  - Edit/Delete actions

**Checkpoint**: Admin จัดการ Categories และ Tags ได้

---

## Phase 12: SEO

**เป้าหมาย**: SEO ready สำหรับ Search Engines

### 12.1 Meta Tags

- [x] T108 [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/page.tsx
- [x] T109 [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/news/[slug]/page.tsx
  - Dynamic title, description
  - Open Graph tags
  - Twitter Card tags
- [x] T110 [P] [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/category/[slug]/page.tsx
- [x] T111 [P] [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/tag/[slug]/page.tsx
- [x] T112 [P] [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/search/page.tsx

### 12.2 Structured Data

- [x] T113 [SEO] สร้าง frontend/components/seo/JsonLd.tsx
- [x] T114 [SEO] เพิ่ม NewsArticle JSON-LD ใน article detail page
- [x] T115 [SEO] เพิ่ม WebSite JSON-LD ใน homepage
- [x] T116 [SEO] เพิ่ม BreadcrumbList JSON-LD ใน article detail page

### 12.3 Sitemap & Robots

- [x] T117 [SEO] สร้าง frontend/app/sitemap.ts (auto-generate)
- [x] T118 [SEO] สร้าง frontend/app/robots.ts (block /admin)

**Checkpoint**: ทดสอบ SEO ด้วย Lighthouse

---

## Phase 13: Performance

**เป้าหมาย**: ผ่าน Core Web Vitals

### 13.1 Image Optimization

- [x] T119 [PERF] สร้าง frontend/components/ui/OptimizedImage.tsx (next/image wrapper)
- [x] T120 [PERF] เพิ่ม lazy loading สำหรับ below-the-fold images
- [x] T121 [PERF] เพิ่ม blur placeholder สำหรับ images

### 13.2 Caching

- [x] T122 [PERF] เพิ่ม ISR revalidate ใน public pages
- [x] T123 [PERF] เพิ่ม Cache-Control headers ใน backend/src/routes/public.ts
- [x] T124 [PERF] Configure Next.js image caching ใน next.config.js

### 13.3 Bundle Optimization

- [x] T125 [PERF] ใช้ dynamic() import สำหรับ RichTextEditor
- [x] T126 [PERF] Analyze bundle size และ optimize imports

**Checkpoint**: LCP < 2.5s, FCP < 1.8s

---

## Phase 14: Security

**เป้าหมาย**: Production-ready security

### 14.1 Backend Security

- [x] T127 [SEC] เพิ่ม Helmet middleware ใน backend/src/app.ts
- [x] T128 [SEC] Configure CORS properly ใน backend/src/app.ts
- [x] T129 [SEC] เพิ่ม Content Security Policy headers
- [x] T130 [SEC] ตรวจสอบ input sanitization ใน articleService.ts

### 14.2 Frontend Security

- [x] T131 [SEC] ตรวจสอบว่าไม่ใช้ dangerouslySetInnerHTML โดยไม่ sanitize
- [x] T132 [SEC] ตรวจสอบว่า JWT เก็บใน httpOnly cookie (ไม่ใช่ localStorage)

**Checkpoint**: Security headers ครบถ้วน

---

## Phase 15: Testing (Optional)

**เป้าหมาย**: Test coverage สำหรับ critical paths

### 15.1 Backend Unit Tests

- [x] T133 [P] [TEST] สร้าง backend/tests/unit/authService.test.ts
- [x] T134 [P] [TEST] สร้าง backend/tests/unit/articleService.test.ts
- [x] T135 [P] [TEST] สร้าง backend/tests/unit/slug.test.ts
- [x] T136 [P] [TEST] สร้าง backend/tests/unit/youtube.test.ts

### 15.2 Backend Integration Tests

- [x] T137 [TEST] สร้าง backend/tests/integration/auth.test.ts
- [x] T138 [TEST] สร้าง backend/tests/integration/articles.test.ts
- [x] T139 [TEST] สร้าง backend/tests/integration/public.test.ts

### 15.3 Frontend Tests

- [x] T140 [P] [TEST] สร้าง frontend/__tests__/components/ArticleCard.test.tsx
- [x] T141 [P] [TEST] สร้าง frontend/__tests__/components/SearchBox.test.tsx

**Checkpoint**: Tests pass

---

## Phase 16: Polish & Documentation

**เป้าหมาย**: Production-ready polish

### 16.1 Error Handling

- [x] T142 [FE] สร้าง frontend/app/not-found.tsx (404 page)
- [x] T143 [FE] สร้าง frontend/app/error.tsx (Error boundary)
- [x] T144 [FE] เพิ่ม loading skeletons ในทุก async components

### 16.2 Responsive Design

- [x] T145 [FE] ทดสอบและแก้ไข responsive บน Mobile (320px-767px)
- [x] T146 [FE] ทดสอบและแก้ไข responsive บน Tablet (768px-1023px)
- [x] T147 [FE] สร้าง mobile hamburger menu ใน Header.tsx

### 16.3 Logging

- [x] T148 [API] ตั้งค่า pino logger ใน backend/src/utils/logger.ts
- [x] T149 [API] เพิ่ม request logging middleware
- [x] T150 [API] เพิ่ม structured logging สำหรับ admin actions

### 16.4 Documentation

- [x] T151 [P] สร้าง backend/README.md
- [x] T152 [P] สร้าง frontend/README.md
- [x] T153 ทดสอบตาม quickstart.md และแก้ไขถ้าจำเป็น

**Checkpoint**: Production ready!

---

## Phase 17: Course Module — Database 🎯 MVP

**เป้าหมาย**: Course schema พร้อมใช้งานใน PostgreSQL

**User Story**: US7 - Admin จัดการ Course

### 17.1 Course Schema

- [x] T154 [DB] เพิ่ม Instructor model ใน backend/prisma/schema.prisma
  - `id, name, bio, avatarUrl, createdAt, updatedAt`
  - AC: `prisma validate` ผ่าน
- [x] T155 [DB] เพิ่ม Course model ใน backend/prisma/schema.prisma
  - `id, title, slug(unique), shortDescription, fullDescription, price, level(enum), totalDuration, coverImageUrl, instructorId(FK), status(enum: DRAFT/PUBLISHED), publishedAt, sortOrder, createdAt, updatedAt`
  - AC: relation ไปยัง Instructor ถูกต้อง
- [x] T156 [P] [DB] เพิ่ม CourseSection model ใน backend/prisma/schema.prisma
  - `id, courseId(FK), title, order, createdAt, updatedAt`
- [x] T157 [P] [DB] เพิ่ม CourseLesson model ใน backend/prisma/schema.prisma
  - `id, sectionId(FK), title, durationMinutes, description, order`
- [x] T158 [P] [DB] เพิ่ม CourseLearnItem model ใน backend/prisma/schema.prisma
  - `id, courseId(FK), text, order`
- [x] T159 [P] [DB] เพิ่ม CourseAudience model ใน backend/prisma/schema.prisma
  - `id, courseId(FK), text, order`
- [x] T160 [DB] เพิ่ม indexes สำหรับ Course performance ใน schema.prisma
  - `@@index([slug])`, `@@index([status])`, `@@index([level])`, `@@index([courseId, order])`, `@@index([sectionId, order])`

### 17.2 Migration & Seed

- [x] T161 [DB] รัน prisma migrate dev สร้าง course migration
  - AC: migration file สร้างสำเร็จ ไม่มี error
- [x] T162 [DB] เพิ่ม seed data สำหรับ Instructor ใน backend/prisma/seed.ts
  - AC: seed 2-3 instructors พร้อม avatar URL
- [x] T163 [DB] เพิ่ม seed data สำหรับ Course + Sections + Lessons ใน backend/prisma/seed.ts
  - AC: seed 2 courses (1 free, 1 paid) พร้อม sections และ lessons

**Checkpoint**: รัน `prisma studio` → เห็น Course tables ครบ

---

## Phase 18: Course Module — Backend API 🎯 MVP

**เป้าหมาย**: Admin CRUD Course/Section/Lesson ได้ผ่าน API; Public ดูคอร์สได้

**User Story**: US7, US8, US9

### 18.1 Validators

- [x] T164 [P] [COURSE] สร้าง backend/src/validators/course.ts
  - `createCourseSchema`, `updateCourseSchema` (Zod)
  - AC: validate title required, slug pattern `/^[a-z0-9-]+$/`, price >= 0
- [x] T165 [P] [COURSE] สร้าง backend/src/validators/instructor.ts
  - `createInstructorSchema`, `updateInstructorSchema` (Zod)
  - AC: validate name required, avatarUrl optional URL

### 18.2 Instructor Service & API

- [x] T166 [COURSE] สร้าง backend/src/services/instructorService.ts
  - `create(data)`, `findAll()`, `findById(id)`, `update(id, data)`, `delete(id)`
  - AC: ใช้ Prisma service layer เท่านั้น
- [x] T167 [COURSE] สร้าง backend/src/controllers/instructorController.ts
  - `GET /admin/instructors`, `POST /`, `PUT /:id`, `DELETE /:id`
- [x] T168 [COURSE] สร้าง backend/src/routes/instructors.ts (protected by requireAdmin)
- [x] T169 [COURSE] ลงทะเบียน instructors routes ใน backend/src/routes/index.ts

### 18.3 Course Service & API

- [x] T170 [COURSE] สร้าง backend/src/services/courseService.ts
  - `create(data)`, `update(id, data)`, `delete(id)` (soft: status=ARCHIVED)
  - `publish(id)`, `unpublish(id)`, `list(filters, pagination)`, `findById(id)`, `findBySlug(slug)`
  - AC: publish ตั้ง `status=PUBLISHED`, `publishedAt=now()`
- [x] T171 [COURSE] สร้าง backend/src/controllers/courseController.ts
  - Admin CRUD: `GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`
  - `POST /:id/publish`, `POST /:id/unpublish`
- [x] T172 [COURSE] สร้าง backend/src/routes/courses.ts (admin, protected by requireAdmin)
- [x] T173 [COURSE] ลงทะเบียน courses routes ใน backend/src/routes/index.ts

### 18.4 Section & Lesson API

- [x] T174 [COURSE] เพิ่ม section management endpoints ใน courseController.ts
  - `GET /:id/sections`, `POST /:id/sections`, `PUT /:id/sections/:sid`, `DELETE /:id/sections/:sid`
  - AC: order field ถูก recalculate หลัง delete
- [x] T175 [COURSE] เพิ่ม lesson management endpoints ใน courseController.ts
  - `POST /:id/sections/:sid/lessons`, `PUT .../:lid`, `DELETE .../:lid`
- [x] T176 [COURSE] เพิ่ม reorder endpoints ใน courseController.ts
  - `POST /:id/sections/reorder` (body: `{ ids: string[] }`)
  - `POST /:id/sections/:sid/lessons/reorder`
  - AC: อัปเดต `order` field ตาม array index

### 18.5 Public Course API

- [x] T177 [COURSE] เพิ่ม course functions ใน backend/src/services/publicService.ts
  - `getPublishedCourses(filters, pagination)` — filter: q, level, free (price=0)
  - `getCourseBySlug(slug)` — include sections + lessons + instructor
  - `getRelatedCourses(slug, limit)` — same level หรือ latest
- [x] T178 [COURSE] เพิ่ม public course endpoints ใน backend/src/controllers/publicController.ts
  - `GET /public/courses`, `GET /public/courses/:slug`, `GET /public/courses/:slug/related`
- [x] T179 [COURSE] ลงทะเบียน course public routes ใน backend/src/routes/public.ts

**Checkpoint**: ทดสอบ `GET /api/v1/public/courses` ผ่าน cURL ได้

---

## Phase 19: Course Module — Admin UI 🎯 MVP

**เป้าหมาย**: Admin จัดการ Course ผ่าน UI ได้ครบ

**User Story**: US7 - Admin จัดการ Course

### 19.1 Types & API Client

- [x] T180 [P] [COURSE] เพิ่ม Course, Instructor, CourseSection, CourseLesson types ใน frontend/types/index.ts
  - AC: type ตรงกับ Prisma schema
- [x] T181 [P] [COURSE] เพิ่ม course + instructor API functions ใน frontend/lib/api.ts
  - Admin: `getCourses`, `getCourse`, `createCourse`, `updateCourse`, `deleteCourse`, `publishCourse`, `unpublishCourse`
  - Admin: `getSections`, `addSection`, `updateSection`, `deleteSection`, `reorderSections`
  - Admin: `getLessons`, `addLesson`, `updateLesson`, `deleteLesson`, `reorderLessons`
  - Admin: `getInstructors`, `createInstructor`, `updateInstructor`, `deleteInstructor`
  - Public: `getPublicCourses`, `getPublicCourse`, `getRelatedCourses`

### 19.2 Instructor Management

- [x] T182 [COURSE] สร้าง frontend/app/admin/instructors/page.tsx
  - list table + create form + edit inline + delete confirm
  - AC: Admin เพิ่ม/แก้ไข/ลบ Instructor ได้ พร้อม avatar URL preview

### 19.3 Course List (Admin)

- [x] T183 [COURSE] สร้าง frontend/app/admin/courses/page.tsx
  - table: title, level, status badge, price, sortOrder, actions
  - AC: filter status, click Edit → /admin/courses/[id]/edit, click Publish/Unpublish ได้

### 19.4 Course Form Components

- [ ] T184 [COURSE] สร้าง frontend/components/admin/CourseBasicForm.tsx
  - fields: title → auto-slug, shortDescription, coverImageUrl (preview), price, level, totalDuration, format (Online/Video/Workshop)
  - AC: slug auto-generate จาก title, แก้ไข manual ได้ (reuse slug util pattern)
- [ ] T185 [COURSE] สร้าง frontend/components/admin/CourseDynamicList.tsx
  - reusable component สำหรับ bullet-list (learnItems, audience, prerequisites)
  - AC: เพิ่ม/ลบ item ได้, บันทึก order
- [ ] T186 [COURSE] สร้าง frontend/components/admin/CurriculumEditor.tsx
  - nested: Section list → Lesson list ภายใน Section
  - up/down reorder สำหรับ Section และ Lesson
  - AC: เพิ่ม/แก้ไข/ลบ Section และ Lesson ได้, reorder API ถูกเรียก

### 19.5 Course Create/Edit Pages

- [ ] T187 [COURSE] สร้าง frontend/app/admin/courses/new/page.tsx
  - tabs: Basic Info | Description (RichTextEditor ✅ reuse) | Curriculum | Details
  - AC: บันทึกสำเร็จ → redirect → /admin/courses/[id]/edit
- [ ] T188 [COURSE] สร้าง frontend/app/admin/courses/[id]/edit/page.tsx
  - โหลดข้อมูล course เดิม, บันทึก, publish/unpublish button
  - AC: เปลี่ยนสถานะ Draft ↔ Published ได้, แสดง status badge

**Checkpoint**: Admin สร้าง Course พร้อม Sections/Lessons ได้ครบ

---

## Phase 20: Course Module — Public UI 🎯 MVP

**เป้าหมาย**: User ดูรายการและรายละเอียด Course ได้ครบ

**User Story**: US8, US9

### 20.1 Course Components

- [ ] T189 [P] [COURSE] สร้าง frontend/components/course/CourseCard.tsx
  - แสดง: cover (next/image), title, price (฿0 = "ฟรี"), level badge, totalDuration, CTA button
  - AC: click → navigate /courses/[slug]
- [ ] T190 [P] [COURSE] สร้าง frontend/components/course/CourseLevelBadge.tsx
  - Beginner (green) / Intermediate (yellow) / Advanced (red)
- [ ] T191 [P] [COURSE] สร้าง frontend/components/course/CurriculumAccordion.tsx
  - expand/collapse per section, แสดง lesson title + durationMinutes
  - AC: แสดง total lesson count และ total duration ที่ section header
- [ ] T192 [P] [COURSE] สร้าง frontend/components/course/InstructorCard.tsx
  - avatar (next/image), name, bio (rich text render ✅ reuse ArticleContent pattern)
- [ ] T193 [P] [COURSE] สร้าง frontend/components/course/RelatedCourses.tsx
  - แสดง 3-4 CourseCard (✅ reuse)
  - AC: ถ้าไม่มี related → ไม่แสดง section

### 20.2 Course Pages (SSR)

- [ ] T194 [COURSE] สร้าง frontend/app/(public)/courses/page.tsx (Course list, SSR)
  - แสดง CourseCard grid, pagination
  - Suspense + Skeleton while loading
  - AC: แสดง published courses เท่านั้น, pagination ทำงานถูกต้อง
- [ ] T195 [COURSE] สร้าง frontend/components/course/CourseFilters.tsx (Client Component)
  - search input (debounce), level filter dropdown, free/paid toggle
  - AC: เปลี่ยน filter → อัปเดต URL searchParams → page re-render
- [ ] T196 [COURSE] สร้าง frontend/app/(public)/courses/[slug]/page.tsx (Course detail, SSR)
  - cover, title, price, instructor card, shortDesc, what you'll learn, curriculum accordion, target audience, prerequisites, related courses
  - AC: 404 ถ้า course ไม่ exists หรือ status=DRAFT

**Checkpoint**: User เปิด /courses เห็น list, คลิกดู detail ครบ

---

## Phase 21: Course Module — SEO & Polish 🎯 MVP

**เป้าหมาย**: Course pages SEO-ready พร้อม error handling

**User Story**: US8 (SEO extension)

### 21.1 Meta Tags

- [ ] T197 [P] [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/courses/page.tsx
  - AC: title = "คอร์สเรียน | TechNews", description สั้นๆ
- [ ] T198 [P] [SEO] เพิ่ม generateMetadata() ใน frontend/app/(public)/courses/[slug]/page.tsx
  - dynamic title = `${course.title} | TechNews`
  - description = shortDescription, OG image = coverImageUrl
  - AC: Next.js `generateMetadata` ทำงาน SSR

### 21.2 Structured Data

- [ ] T199 [SEO] เพิ่ม Course JSON-LD ใน frontend/app/(public)/courses/[slug]/page.tsx
  - `@type: Course`, `name`, `description`, `provider`, `image`, `offers.price`
  - AC: valid JSON-LD ตาม schema.org/Course spec (✅ reuse JsonLd.tsx component)

### 21.3 Sitemap & Robots

- [ ] T200 [SEO] อัปเดต frontend/app/sitemap.ts เพิ่ม `/courses/[slug]` entries
  - AC: published courses ทุกตัวปรากฏใน sitemap (✅ ต่อยอดจาก Blog sitemap)
- [ ] T201 [SEO] อัปเดต frontend/app/robots.ts block `/admin/courses` และ `/admin/instructors`

### 21.4 Security & Logging

- [ ] T202 [SEC] เพิ่ม HTML sanitization (DOMPurify) สำหรับ `fullDescription` ใน backend/src/services/courseService.ts
  - AC: sanitize ก่อน save เหมือน articleService.ts (✅ reuse sanitize.ts)
- [ ] T203 [COURSE] เพิ่ม admin action logging (create/update/delete/publish) ใน backend/src/controllers/courseController.ts
  - AC: ✅ reuse pino logger pattern จาก articleController.ts

### 21.5 Frontend Polish

- [ ] T204 [P] [FE] เพิ่ม loading skeleton สำหรับ frontend/app/(public)/courses/page.tsx
  - AC: Skeleton แสดงขณะ SSR loading ป้องกัน CLS
- [ ] T205 [P] [FE] เพิ่ม loading skeleton สำหรับ frontend/app/(public)/courses/[slug]/page.tsx
- [ ] T206 [FE] เพิ่ม error boundary + not-found handler ใน frontend/app/(public)/courses/[slug]/page.tsx
  - AC: slug ไม่มีใน DB → แสดง 404 page พร้อม "คอร์สแนะนำ" section (✅ pattern จาก not-found.tsx)

**Checkpoint**: Lighthouse SEO score > 90 สำหรับ /courses/[slug]

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Database
    ↓
Phase 3: Backend Core ──→ Phase 4: Auth ──→ Phase 5: Blog API
                                              ↓
                         Phase 6: Public API ←┘
                              ↓
Phase 7: Frontend Setup ←─────┘
    ↓
Phase 8: Public Pages ──→ Phase 9: Search/Category
    ↓
Phase 10: Admin Panel ──→ Phase 11: Category/Tag Mgmt
    ↓
Phase 12: SEO ──→ Phase 13: Performance ──→ Phase 14: Security
    ↓
Phase 15: Testing (Optional)
    ↓
Phase 16: Polish
    ↓
[Course Module]
    ↓
Phase 17: Course DB (T154-T163)          ← depends on Phase 16 done
    ↓
Phase 18: Course Backend API (T164-T179) ← depends on Phase 17
    ↓
Phase 19: Course Admin UI (T180-T188)    ← depends on Phase 18 + Phase 10 (Admin layout)
    ↓
Phase 20: Course Public UI (T189-T196)   ← depends on Phase 18 + Phase 7 (FE Setup)
    ↓
Phase 21: Course SEO & Polish (T197-T206)← depends on Phase 19 + Phase 20
```

### MVP Scope (User Stories P1)

**เฉพาะ MVP ให้ทำ**:
- Phase 1-8, 10 (Core functionality)
- Phase 12 (Basic SEO)
- Phase 14 (Security)

**หลัง MVP**:
- Phase 9 (Search/Category pages)
- Phase 11 (Admin Category/Tag management)
- Phase 13 (Performance optimization)
- Phase 15-16 (Testing & Polish)

**Course Module MVP (ทำทั้งหมด)**:
- Phase 17-21 ทุก task เป็น MVP (display-only, ไม่มี enrollment/payment)

---

## Parallel Opportunities

### Within Phase 2 (Database)

```
T011 [P] Category model  ─┬─→  T013 Article model
T012 [P] Tag model       ─┘
```

### Within Phase 5 (Blog API)

```
T038 [P] article.ts validator  ─┬─→  T042 articleService.ts
T039 [P] slug.ts              ─┤
T040 [P] sanitize.ts          ─┤
T041 [P] youtube.ts           ─┘
```

### Within Phase 8 (Frontend Public)

```
T080 [P] ArticleCard.tsx     ─┬─→  T086 Homepage
T081 [P] ArticleGrid.tsx     ─┤
T082 [P] ArticleContent.tsx  ─┤
T083 [P] YouTubeEmbed.tsx    ─┤
T084 [P] RelatedArticles.tsx ─┘
```

### Within Phase 17 (Course DB)

```
T156 [P] CourseSection model   ─┬─→  T160 indexes ─→ T161 migration
T157 [P] CourseLesson model    ─┤
T158 [P] CourseLearnItem model ─┤
T159 [P] CourseAudience model  ─┘
```

### Within Phase 18 (Course API)

```
T164 [P] course validator     ─┬─→  T170 courseService.ts
T165 [P] instructor validator ─┘

T166 instructorService ─→ T167 instructorController (parallel กับ T170-T171)
```

### Within Phase 19 (Admin UI)

```
T180 [P] types/index.ts ─┬─→  T182-T188
T181 [P] api.ts         ─┘

T184 [P] CourseBasicForm    ─┬─→  T187 new/page.tsx
T185 [P] CourseDynamicList  ─┤
T186 [P] CurriculumEditor   ─┘
```

### Within Phase 20 (Public UI)

```
T189 [P] CourseCard          ─┬─→  T194 courses/page.tsx
T190 [P] CourseLevelBadge    ─┤
T191 [P] CurriculumAccordion ─┤
T192 [P] InstructorCard      ─┤
T193 [P] RelatedCourses      ─┘
```

---

## Task Summary

| Category | Task Count | MVP Tasks |
|----------|:----------:|:---------:|
| Setup | 8 | 8 |
| Database | 12 | 12 |
| Backend API Core | 7 | 7 |
| Admin Auth | 10 | 10 |
| Blog Management | 18 | 18 |
| Public API | 8 | 8 |
| Frontend Setup | 13 | 13 |
| Frontend Public | 13 | 13 |
| Search/Category | 4 | - |
| Admin Panel | 12 | 12 |
| Category/Tag Mgmt | 2 | - |
| SEO | 11 | 5 |
| Performance | 8 | - |
| Security | 6 | 6 |
| Testing | 9 | - |
| Polish | 12 | 6 |
| **Course DB** | **10** | **10** |
| **Course Backend API** | **16** | **16** |
| **Course Admin UI** | **9** | **9** |
| **Course Public UI** | **8** | **8** |
| **Course SEO & Polish** | **10** | **10** |
| **Total** | **206** | **~171** |

---

## Notes

- **[P]** tasks สามารถทำพร้อมกันได้ (ไฟล์ต่างกัน)
- **MVP** หมายถึง tasks ที่จำเป็นสำหรับ minimum viable product
- Commit หลังจากทำแต่ละ task หรือกลุ่มของ tasks ที่เกี่ยวข้อง
- ทดสอบที่แต่ละ Checkpoint ก่อนไปต่อ
