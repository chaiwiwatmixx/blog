# Implementation Plan: TechNews Platform

**Branch**: `001-tech-news-platform` | **Date**: 2026-02-14 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/001-tech-news-platform/spec.md`  
**Constitution**: `.specify/memory/constitution.md`

---

## Summary

พัฒนาเว็บไซต์ข่าวและบทความเทคโนโลยี ที่มี Admin จัดการเนื้อหา และ User (ผู้อ่านทั่วไป) สามารถอ่านบทความได้โดยไม่ต้องสมัครสมาชิก เน้น SEO ดี, โหลดเร็ว, UI ทันสมัย และโครงสร้างระดับ Production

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
| **Scale/Scope** | 1,000 concurrent users, 6 public pages, 6 admin pages |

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
│   │   └── search/page.tsx        # ผลการค้นหา
│   ├── admin/                     # Admin routes (protected)
│   │   ├── layout.tsx             # Auth check
│   │   ├── page.tsx               # Dashboard
│   │   ├── login/page.tsx         # Login
│   │   ├── articles/
│   │   │   ├── page.tsx           # Article list
│   │   │   ├── new/page.tsx       # Create
│   │   │   └── [id]/edit/page.tsx # Edit
│   │   ├── categories/page.tsx    # Category management
│   │   └── tags/page.tsx          # Tag management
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
│   │   └── public.ts              # Public API (articles, search)
│   ├── controllers/
│   │   ├── articleController.ts
│   │   ├── categoryController.ts
│   │   ├── tagController.ts
│   │   ├── authController.ts
│   │   └── publicController.ts
│   ├── services/
│   │   ├── articleService.ts
│   │   ├── categoryService.ts
│   │   ├── tagService.ts
│   │   ├── authService.ts
│   │   └── searchService.ts
│   ├── middlewares/
│   │   ├── auth.ts
│   │   ├── validate.ts
│   │   ├── rateLimiter.ts
│   │   └── errorHandler.ts
│   ├── validators/                # Zod schemas
│   │   ├── article.ts
│   │   ├── category.ts
│   │   └── auth.ts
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
│   └── /tags
│       ├── GET    /             # List all
│       ├── POST   /             # Create
│       ├── PUT    /:id          # Update
│       └── DELETE /:id          # Delete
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
    └── /home
        ├── GET /featured        # Featured articles
        ├── GET /latest          # Latest articles
        └── GET /popular         # Popular articles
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
| **URL Structure** | `/news/{slug}`, `/category/{slug}`, `/tag/{slug}` |
| **Server Rendering** | Next.js SSR สำหรับทุก public pages |
| **Meta Tags** | `generateMetadata()` ใน Next.js App Router |
| **Canonical URLs** | ทุกหน้าต้องมี canonical |

### Phase 3 SEO Tasks

| Item | Implementation |
|------|----------------|
| **JSON-LD** | `NewsArticle`, `WebSite`, `BreadcrumbList` |
| **Sitemap** | `app/sitemap.ts` auto-generate |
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

## Next Steps

1. **Phase 0**: สร้าง `research.md` (Best practices research)
2. **Phase 1**: สร้าง `data-model.md`, `contracts/`, `quickstart.md`
3. **Run**: `/speckit.tasks` เพื่อสร้าง task list

---

## Complexity Tracking

> ✅ ไม่มี Constitution violations - ไม่ต้องกรอกส่วนนี้
