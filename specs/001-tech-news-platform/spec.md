# System Specification: TechNews Platform
## ระบบเว็บข่าว/บทความเทคโนโลยี

**Feature Branch**: `001-tech-news-platform`  
**Created**: 2026-02-14  
**Status**: Draft  
**Constitution**: `.specify/memory/constitution.md`

---

## 1. System Overview (ภาพรวมระบบ)

### 1.1 วัตถุประสงค์

พัฒนาเว็บไซต์ข่าวและบทความเทคโนโลยีที่:
- โหลดเร็ว และ SEO ดี
- UI ทันสมัย เรียบง่าย อ่านง่าย
- ดูแลรักษาง่าย
- โครงสร้างระดับ production

### 1.2 ขอบเขตระบบ

| รายการ | รายละเอียด |
|--------|-------------|
| **ประเภทเว็บ** | เว็บข่าว/บทความเทคโนโลยี |
| **ผู้ใช้งาน** | Admin (จัดการเนื้อหา), User (อ่านเนื้อหา) |
| **ระบบสมาชิก** | ไม่มี (User ไม่ต้องลงทะเบียน) |
| **ภาษา** | ไทย (รองรับขยายเป็น Multi-language ในอนาคต) |
| **สื่อ** | รูปภาพ (URL), วิดีโอ (YouTube embed เท่านั้น) |

### 1.3 Stakeholders

- **Admin**: ผู้จัดการเนื้อหา เขียน/แก้ไข/เผยแพร่บทความ
- **User**: ผู้อ่านทั่วไป เข้าชมเว็บไซต์เพื่ออ่านข่าว/บทความ
- **Search Engine**: Google, Bing และ search engines อื่นๆ ที่ต้อง crawl เนื้อหา

---

## 2. Roles & Permissions (บทบาทและสิทธิ์)

### 2.1 Admin

| Permission | Description |
|------------|-------------|
| **Login/Logout** | เข้าสู่ระบบและออกจากระบบ |
| **Dashboard Access** | เข้าถึงหน้า Dashboard ดูสถิติ |
| **Article CRUD** | สร้าง, อ่าน, แก้ไข, ลบ บทความ |
| **Publish/Unpublish** | เผยแพร่และยกเลิกการเผยแพร่บทความ |
| **Category Management** | จัดการหมวดหมู่ (สร้าง, แก้ไข, ลบ) |
| **Tag Management** | จัดการ Tags (สร้าง, แก้ไข, ลบ) |
| **View Analytics** | ดูสถิติการเข้าชม |

### 2.2 User (ผู้อ่านทั่วไป)

| Permission | Description |
|------------|-------------|
| **View Homepage** | ดูหน้าแรกและข่าวเด่น |
| **View Articles** | อ่านบทความที่เผยแพร่แล้ว |
| **Browse Categories** | เรียกดูบทความตามหมวดหมู่ |
| **Browse Tags** | เรียกดูบทความตาม Tags |
| **Search** | ค้นหาบทความ |
| **View Recommendations** | ดูบทความแนะนำ |

### 2.3 Permission Matrix

| Action | Admin | User |
|--------|:-----:|:----:|
| ดูหน้าแรก | ✅ | ✅ |
| อ่านบทความ | ✅ | ✅ |
| ค้นหาบทความ | ✅ | ✅ |
| ดูหมวดหมู่ | ✅ | ✅ |
| ดูบทความแนะนำ | ✅ | ✅ |
| เข้าสู่ระบบ Admin | ✅ | ❌ |
| สร้าง/แก้ไข/ลบบทความ | ✅ | ❌ |
| จัดการหมวดหมู่ | ✅ | ❌ |
| จัดการ Tags | ✅ | ❌ |
| ดู Dashboard | ✅ | ❌ |

---

## 3. Functional Requirements (ความต้องการด้านฟังก์ชัน)

### 3.1 Admin Authentication (ระบบยืนยันตัวตน Admin)

- **FR-AUTH-001**: ระบบต้องมีหน้า Login สำหรับ Admin
- **FR-AUTH-002**: ระบบต้องยืนยันตัวตนด้วย Email และ Password
- **FR-AUTH-003**: ระบบต้องเข้ารหัส Password ด้วย bcrypt
- **FR-AUTH-004**: ระบบต้องออก Token หลัง Login สำเร็จ (อายุ 24 ชั่วโมง)
- **FR-AUTH-005**: ระบบต้องมีฟังก์ชัน Logout
- **FR-AUTH-006**: ระบบต้องป้องกัน Brute Force Attack (จำกัด 5 ครั้ง/15 นาที)
- **FR-AUTH-007**: ระบบต้อง Redirect ไป Login page เมื่อ Token หมดอายุ

### 3.2 Blog CRUD (การจัดการบทความ)

#### 3.2.1 Create Article (สร้างบทความ)

- **FR-BLOG-001**: Admin ต้องสามารถสร้างบทความใหม่ได้
- **FR-BLOG-002**: ฟอร์มสร้างบทความต้องมีฟิลด์:
  - Title (ชื่อบทความ) - บังคับ, 1-200 ตัวอักษร
  - Slug (URL-friendly name) - สร้างอัตโนมัติจาก Title, แก้ไขได้
  - Excerpt (บทคัดย่อ) - บังคับ, 1-500 ตัวอักษร
  - Content (เนื้อหา) - บังคับ, Rich Text
  - Featured Image URL - ไม่บังคับ, ต้องเป็น URL ที่ถูกต้อง
  - YouTube Video URL - ไม่บังคับ, ต้องเป็น YouTube URL เท่านั้น
  - Category (หมวดหมู่) - บังคับ, เลือกจากที่มีอยู่
  - Tags - ไม่บังคับ, เลือกหลายรายการได้
  - Status (Draft/Published) - Default: Draft
- **FR-BLOG-003**: ระบบต้อง Validate Slug เป็น lowercase และ kebab-case
- **FR-BLOG-004**: ระบบต้องตรวจสอบว่า Slug ไม่ซ้ำกัน

#### 3.2.2 Read Article (อ่านบทความ)

- **FR-BLOG-005**: Admin ต้องสามารถดูรายการบทความทั้งหมด (Draft + Published)
- **FR-BLOG-006**: Admin ต้องสามารถกรองบทความตาม Status, Category, Date
- **FR-BLOG-007**: Admin ต้องสามารถค้นหาบทความจาก Title, Content
- **FR-BLOG-008**: รายการบทความต้องแสดง: Title, Status, Category, Views, Date

#### 3.2.3 Update Article (แก้ไขบทความ)

- **FR-BLOG-009**: Admin ต้องสามารถแก้ไขบทความที่มีอยู่
- **FR-BLOG-010**: การแก้ไขต้องบันทึก Updated timestamp
- **FR-BLOG-011**: ระบบต้องแสดง Preview ก่อนบันทึก

#### 3.2.4 Delete Article (ลบบทความ)

- **FR-BLOG-012**: Admin ต้องสามารถลบบทความได้
- **FR-BLOG-013**: ระบบต้องยืนยันก่อนลบ (Confirmation dialog)
- **FR-BLOG-014**: การลบเป็น Hard Delete (ลบถาวร)

#### 3.2.5 Publish/Unpublish

- **FR-BLOG-015**: Admin ต้องสามารถเผยแพร่บทความ (Draft → Published)
- **FR-BLOG-016**: Admin ต้องสามารถยกเลิกการเผยแพร่ (Published → Draft)
- **FR-BLOG-017**: เมื่อเผยแพร่ ระบบต้องบันทึก Published timestamp

### 3.3 Category Management (การจัดการหมวดหมู่)

- **FR-CAT-001**: Admin ต้องสามารถดูรายการหมวดหมู่ทั้งหมด
- **FR-CAT-002**: Admin ต้องสามารถสร้างหมวดหมู่ใหม่:
  - Name (ชื่อหมวดหมู่) - บังคับ, 1-100 ตัวอักษร
  - Slug - สร้างอัตโนมัติ, แก้ไขได้
  - Description (คำอธิบาย) - ไม่บังคับ
- **FR-CAT-003**: Admin ต้องสามารถแก้ไขหมวดหมู่
- **FR-CAT-004**: Admin ต้องสามารถลบหมวดหมู่ที่ไม่มีบทความ
- **FR-CAT-005**: ระบบต้องป้องกันการลบหมวดหมู่ที่มีบทความอยู่

### 3.4 Tag Management (การจัดการ Tags)

- **FR-TAG-001**: Admin ต้องสามารถดูรายการ Tags ทั้งหมด
- **FR-TAG-002**: Admin ต้องสามารถสร้าง Tag ใหม่:
  - Name (ชื่อ Tag) - บังคับ, 1-50 ตัวอักษร
  - Slug - สร้างอัตโนมัติ
- **FR-TAG-003**: Admin ต้องสามารถแก้ไข Tag
- **FR-TAG-004**: Admin ต้องสามารถลบ Tag (จะถูกถอดจากบทความที่ใช้อยู่)
- **FR-TAG-005**: ระบบต้องรองรับการเพิ่ม Tag ใหม่ขณะสร้าง/แก้ไขบทความ

### 3.5 Rich Text Editor (ตัวแก้ไขเนื้อหา)

- **FR-EDITOR-001**: ระบบต้องมี Rich Text Editor สำหรับเขียนเนื้อหาบทความ
- **FR-EDITOR-002**: Editor ต้องรองรับ:
  - **Text Formatting**: Bold, Italic, Underline, Strikethrough
  - **Headings**: H1, H2, H3
  - **Lists**: Ordered list, Unordered list
  - **Links**: Insert/Edit links
  - **Blockquote**: Quote blocks
  - **Code**: Inline code, Code blocks
  - **Media**: Insert image URL, Embed YouTube video
- **FR-EDITOR-003**: Editor ต้องแสดง Preview แบบ Real-time
- **FR-EDITOR-004**: ระบบต้อง Sanitize HTML content ก่อนบันทึก (ป้องกัน XSS)

### 3.6 Search (ระบบค้นหา)

- **FR-SEARCH-001**: User ต้องสามารถค้นหาบทความจากหน้าเว็บ
- **FR-SEARCH-002**: การค้นหาต้องค้นจาก Title และ Content
- **FR-SEARCH-003**: ผลการค้นหาต้องแสดงเฉพาะบทความที่ Published
- **FR-SEARCH-004**: ผลการค้นหาต้องเรียงตาม Relevance หรือ Date
- **FR-SEARCH-005**: ระบบต้องแสดง Highlighted keywords ในผลการค้นหา
- **FR-SEARCH-006**: ระบบต้องรองรับ Pagination สำหรับผลการค้นหา
- **FR-SEARCH-007**: ระบบต้องแสดงจำนวนผลลัพธ์ที่พบ

### 3.7 Recommendation Logic (ระบบแนะนำบทความ)

- **FR-REC-001**: ระบบต้องแสดงบทความแนะนำท้ายบทความที่กำลังอ่าน
- **FR-REC-002**: บทความแนะนำต้องมาจาก:
  - หมวดหมู่เดียวกัน (Primary)
  - Tags เดียวกัน (Secondary)
- **FR-REC-003**: ระบบต้องไม่แสดงบทความปัจจุบันในรายการแนะนำ
- **FR-REC-004**: แสดงบทความแนะนำ 3-6 รายการ
- **FR-REC-005**: เรียงลำดับตาม:
  1. ความเกี่ยวข้อง (จำนวน Tags ที่ตรงกัน)
  2. วันที่เผยแพร่ (ใหม่กว่า)
  3. ยอดเข้าชม (สูงกว่า)
- **FR-REC-006**: หน้าแรกต้องแสดง "บทความยอดนิยม" (Top viewed articles)
- **FR-REC-007**: หน้าแรกต้องแสดง "บทความล่าสุด" (Latest articles)

---

## 4. Page Requirements (ความต้องการด้านหน้าเว็บ)

### 4.1 Public Pages (หน้าสำหรับ User)

#### 4.1.1 Homepage (หน้าแรก)

| Element | Description |
|---------|-------------|
| **Header** | Logo, Navigation menu, Search box |
| **Hero Section** | บทความเด่น 1-3 รายการ |
| **Latest Articles** | บทความล่าสุด 6-10 รายการ (Grid layout) |
| **Popular Articles** | บทความยอดนิยม 5 รายการ (Sidebar หรือ Section) |
| **Category Links** | ลิงก์ไปยังหมวดหมู่ต่างๆ |
| **Footer** | ข้อมูลเว็บ, Social links, Copyright |

#### 4.1.2 Article List Page (หน้ารายการบทความ)

| Element | Description |
|---------|-------------|
| **Page Title** | "ข่าวทั้งหมด" หรือชื่อหมวดหมู่/Tag |
| **Filter Options** | กรองตาม Category, Sort by Date/Views |
| **Article Cards** | แสดง Image, Title, Excerpt, Date, Category |
| **Pagination** | 10-20 บทความต่อหน้า |

#### 4.1.3 Article Detail Page (หน้าอ่านบทความ)

| Element | Description |
|---------|-------------|
| **Breadcrumb** | Home > Category > Article Title |
| **Article Header** | Title, Author, Date, Category, Tags |
| **Featured Image** | รูปภาพหลัก (ถ้ามี) |
| **Article Content** | เนื้อหาบทความ (Rich text rendered) |
| **YouTube Video** | Embedded video (ถ้ามี) |
| **Share Buttons** | แชร์ไปยัง Social media |
| **Related Articles** | บทความที่เกี่ยวข้อง 3-6 รายการ |

#### 4.1.4 Category Page (หน้าหมวดหมู่)

| Element | Description |
|---------|-------------|
| **Category Title** | ชื่อหมวดหมู่ |
| **Category Description** | คำอธิบายหมวดหมู่ |
| **Article List** | รายการบทความในหมวดหมู่ |
| **Pagination** | แบ่งหน้า |

#### 4.1.5 Search Results Page (หน้าผลการค้นหา)

| Element | Description |
|---------|-------------|
| **Search Query** | แสดง keyword ที่ค้นหา |
| **Results Count** | จำนวนผลลัพธ์ |
| **Results List** | รายการบทความที่ตรงกับการค้นหา |
| **No Results** | ข้อความเมื่อไม่พบผลลัพธ์ + แนะนำบทความ |

#### 4.1.6 404 Page (หน้า Not Found)

| Element | Description |
|---------|-------------|
| **Error Message** | "ไม่พบหน้าที่คุณต้องการ" |
| **Suggestions** | ลิงก์ไปยังหน้าแรก, หน้าค้นหา |
| **Popular Articles** | แนะนำบทความยอดนิยม |

### 4.2 Admin Pages (หน้าสำหรับ Admin)

#### 4.2.1 Login Page

| Element | Description |
|---------|-------------|
| **Login Form** | Email, Password fields |
| **Submit Button** | ปุ่ม Login |
| **Error Messages** | แสดง error เมื่อ login ผิดพลาด |

#### 4.2.2 Dashboard Page

| Element | Description |
|---------|-------------|
| **Statistics Cards** | Total Articles, Total Views, Categories, Tags |
| **Recent Articles** | บทความล่าสุด 5-10 รายการ |
| **Quick Actions** | ลิงก์ไปยัง Create Article, Manage Categories |
| **Views Chart** | กราฟยอดเข้าชม 7-30 วัน (Optional) |

#### 4.2.3 Article Management Page

| Element | Description |
|---------|-------------|
| **Create Button** | ปุ่มสร้างบทความใหม่ |
| **Filter/Search** | กรอง Status, Category, ค้นหา |
| **Article Table** | Title, Status, Category, Views, Date, Actions |
| **Pagination** | แบ่งหน้า |
| **Bulk Actions** | Delete selected (Optional) |

#### 4.2.4 Article Editor Page

| Element | Description |
|---------|-------------|
| **Form Fields** | Title, Slug, Excerpt, Category, Tags, Image URL, Video URL |
| **Rich Text Editor** | สำหรับเขียนเนื้อหา |
| **Preview Panel** | แสดง Preview ของบทความ |
| **Action Buttons** | Save Draft, Publish, Cancel |

#### 4.2.5 Category Management Page

| Element | Description |
|---------|-------------|
| **Create Form** | Name, Slug, Description |
| **Category List** | Name, Slug, Article Count, Actions |
| **Edit/Delete Actions** | Inline edit หรือ Modal |

#### 4.2.6 Tag Management Page

| Element | Description |
|---------|-------------|
| **Create Form** | Name |
| **Tag List** | Name, Slug, Article Count, Actions |
| **Edit/Delete Actions** | Inline edit หรือ Modal |

---

## 5. Media Handling (การจัดการสื่อ)

### 5.1 Image Handling

- **MH-IMG-001**: รูปภาพทั้งหมดต้องใช้ URL จากแหล่งภายนอก (ไม่อัปโหลดไฟล์)
- **MH-IMG-002**: ระบบต้อง Validate URL format ก่อนบันทึก
- **MH-IMG-003**: ระบบต้องรองรับ formats: JPG, PNG, WEBP, GIF
- **MH-IMG-004**: แสดง Placeholder เมื่อ Image URL ไม่สามารถโหลดได้
- **MH-IMG-005**: ใช้ Image optimization (lazy loading, responsive sizes)

### 5.2 YouTube Video Handling

- **MH-VID-001**: ระบบต้องรับเฉพาะ YouTube URL เท่านั้น
- **MH-VID-002**: รองรับ URL formats:
  - `https://www.youtube.com/watch?v=VIDEO_ID`
  - `https://youtu.be/VIDEO_ID`
  - `https://www.youtube.com/embed/VIDEO_ID`
- **MH-VID-003**: ระบบต้อง Extract VIDEO_ID และแปลงเป็น Embed URL
- **MH-VID-004**: Video ต้องแสดงแบบ Responsive (16:9 ratio)
- **MH-VID-005**: แสดง Thumbnail placeholder ก่อน User คลิกเล่น (Performance)

---

## 6. SEO Requirements (ความต้องการด้าน SEO)

### 6.1 URL Structure

- **SEO-URL-001**: ทุก Article URL ต้องใช้ Slug: `/news/{slug}`
- **SEO-URL-002**: ทุก Category URL ต้องใช้ Slug: `/category/{slug}`
- **SEO-URL-003**: ทุก Tag URL ต้องใช้ Slug: `/tag/{slug}`
- **SEO-URL-004**: URL ต้องเป็น lowercase และ kebab-case เท่านั้น
- **SEO-URL-005**: ห้ามใช้ Query params สำหรับ Content identification

### 6.2 Meta Tags

- **SEO-META-001**: ทุกหน้าต้องมี Unique `<title>` tag (50-60 ตัวอักษร)
- **SEO-META-002**: ทุกหน้าต้องมี `<meta name="description">` (150-160 ตัวอักษร)
- **SEO-META-003**: ทุกหน้าบทความต้องมี Open Graph tags:
  - `og:title`, `og:description`, `og:image`, `og:url`, `og:type`
- **SEO-META-004**: ทุกหน้าบทความต้องมี Twitter Card tags:
  - `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- **SEO-META-005**: ทุกหน้าต้องมี Canonical URL

### 6.3 Structured Data

- **SEO-SD-001**: หน้าบทความต้องมี JSON-LD Schema type `NewsArticle`
- **SEO-SD-002**: หน้าแรกต้องมี JSON-LD Schema type `WebSite` พร้อม SearchAction
- **SEO-SD-003**: Breadcrumb ต้องมี JSON-LD Schema type `BreadcrumbList`

### 6.4 Sitemap & Robots

- **SEO-SITE-001**: ระบบต้อง Auto-generate `sitemap.xml`
- **SEO-SITE-002**: Sitemap ต้องอัปเดตทุกครั้งที่มีการเผยแพร่/แก้ไขบทความ
- **SEO-SITE-003**: ระบบต้องมี `robots.txt` ที่กำหนด rules อย่างถูกต้อง
- **SEO-SITE-004**: Admin pages ต้องถูก block จาก robots

### 6.5 Performance for SEO

- **SEO-PERF-001**: หน้าบทความต้องเป็น Server-Side Rendered (SSR)
- **SEO-PERF-002**: First Contentful Paint (FCP) < 1.8 วินาที
- **SEO-PERF-003**: Largest Contentful Paint (LCP) < 2.5 วินาที
- **SEO-PERF-004**: Cumulative Layout Shift (CLS) < 0.1

---

## 7. Non-Functional Requirements (ความต้องการที่ไม่ใช่ฟังก์ชัน)

### 7.1 Performance

- **NFR-PERF-001**: Time to First Byte (TTFB) < 600ms
- **NFR-PERF-002**: First Contentful Paint (FCP) < 1.8 วินาที
- **NFR-PERF-003**: Largest Contentful Paint (LCP) < 2.5 วินาที
- **NFR-PERF-004**: First Input Delay (FID) < 100ms
- **NFR-PERF-005**: Cumulative Layout Shift (CLS) < 0.1
- **NFR-PERF-006**: Initial JavaScript bundle < 100KB (gzipped)
- **NFR-PERF-007**: API response time < 200ms (average)
- **NFR-PERF-008**: Database queries < 50ms (average)
- **NFR-PERF-009**: รองรับ Concurrent users อย่างน้อย 1,000 users

### 7.2 Security

- **NFR-SEC-001**: Password ต้องเข้ารหัสด้วย bcrypt (cost factor 12)
- **NFR-SEC-002**: ใช้ HTTPS เท่านั้น
- **NFR-SEC-003**: JWT tokens ต้องเก็บใน httpOnly cookies (ไม่ใช่ localStorage)
- **NFR-SEC-004**: ป้องกัน XSS attacks ด้วย Content Security Policy
- **NFR-SEC-005**: ป้องกัน SQL Injection (ใช้ Parameterized queries)
- **NFR-SEC-006**: ป้องกัน CSRF attacks
- **NFR-SEC-007**: Rate limiting สำหรับ API endpoints
- **NFR-SEC-008**: Sanitize HTML content ที่รับจาก Rich Text Editor
- **NFR-SEC-009**: Security headers (X-Frame-Options, X-Content-Type-Options, etc.)

### 7.3 Responsive Design

- **NFR-RESP-001**: รองรับ Breakpoints:
  - Mobile: 320px - 767px
  - Tablet: 768px - 1023px
  - Desktop: 1024px - 1279px
  - Wide: 1280px+
- **NFR-RESP-002**: Touch targets ขนาดขั้นต่ำ 44x44px บน Mobile
- **NFR-RESP-003**: ไม่มี Horizontal scrolling บน Mobile
- **NFR-RESP-004**: Font size ขั้นต่ำ 16px บน Mobile
- **NFR-RESP-005**: Images ต้อง Responsive และไม่เกินขนาดหน้าจอ
- **NFR-RESP-006**: Navigation ต้องใช้ Hamburger menu บน Mobile

### 7.4 Logging & Monitoring

- **NFR-LOG-001**: Log ทุก API requests (method, path, status, duration)
- **NFR-LOG-002**: Log ทุก Authentication events (login success/failure)
- **NFR-LOG-003**: Log ทุก Admin actions (CRUD operations)
- **NFR-LOG-004**: Log errors พร้อม Stack trace
- **NFR-LOG-005**: Log format: JSON structured logging
- **NFR-LOG-006**: Log levels: ERROR, WARN, INFO, DEBUG
- **NFR-LOG-007**: ไม่ Log sensitive data (passwords, tokens)
- **NFR-LOG-008**: Retain logs อย่างน้อย 30 วัน

---

## 8. User Scenarios & Testing (สถานการณ์ผู้ใช้และการทดสอบ)

### User Story 1 - อ่านบทความ (Priority: P1)

ผู้อ่านเข้ามาที่เว็บไซต์และอ่านบทความเทคโนโลยีที่สนใจ

**Why this priority**: เป็น Core feature หลักของเว็บ ต้องทำงานได้ก่อน

**Independent Test**: สามารถทดสอบได้โดยเปิดหน้าบทความและอ่านเนื้อหาได้ครบถ้วน

**Acceptance Scenarios**:

1. **Given** ผู้ใช้เปิดหน้าแรก, **When** คลิกที่บทความใดๆ, **Then** เห็นหน้าบทความพร้อมเนื้อหา, รูปภาพ, และ metadata
2. **Given** ผู้ใช้อยู่ในหน้าบทความ, **When** เลื่อนอ่านจนจบ, **Then** เห็นบทความแนะนำด้านล่าง
3. **Given** บทความมี YouTube video, **When** ผู้ใช้คลิกเล่น, **Then** video เล่นได้ภายใน embed player

---

### User Story 2 - ค้นหาบทความ (Priority: P1)

ผู้อ่านต้องการค้นหาบทความจาก keyword ที่สนใจ

**Why this priority**: ช่วยให้ผู้ใช้เข้าถึงเนื้อหาที่ต้องการได้เร็ว

**Independent Test**: สามารถทดสอบได้โดยพิมพ์ keyword และดูผลการค้นหา

**Acceptance Scenarios**:

1. **Given** ผู้ใช้อยู่หน้าใดก็ได้, **When** พิมพ์ keyword ในช่องค้นหาและกด Enter, **Then** เห็นผลการค้นหาที่ตรงกับ keyword
2. **Given** ค้นหา keyword ที่ไม่มีผลลัพธ์, **When** ระบบประมวลผลเสร็จ, **Then** เห็นข้อความ "ไม่พบผลลัพธ์" และแนะนำบทความอื่น
3. **Given** ผลการค้นหามีมากกว่า 10 รายการ, **When** เลื่อนดูผลลัพธ์, **Then** สามารถใช้ Pagination ดูหน้าถัดไปได้

---

### User Story 3 - Admin สร้างบทความ (Priority: P1)

Admin ต้องการสร้างบทความใหม่และเผยแพร่

**Why this priority**: เป็นหน้าที่หลักของ Admin ในการสร้างเนื้อหา

**Independent Test**: สามารถทดสอบได้โดยสร้างบทความใหม่และตรวจสอบว่าแสดงบนเว็บ

**Acceptance Scenarios**:

1. **Given** Admin logged in, **When** กรอกข้อมูลบทความครบและกด Publish, **Then** บทความแสดงบนหน้าเว็บทันที
2. **Given** Admin กำลังสร้างบทความ, **When** กรอก Title, **Then** Slug ถูกสร้างอัตโนมัติ
3. **Given** Admin ใช้ Rich Text Editor, **When** ใส่รูปภาพหรือ video, **Then** Preview แสดงผลถูกต้อง

---

### User Story 4 - Admin จัดการหมวดหมู่ (Priority: P2)

Admin ต้องการสร้างและจัดการหมวดหมู่สำหรับจัดระเบียบบทความ

**Why this priority**: ช่วยจัดระเบียบเนื้อหา แต่ไม่จำเป็นต้องมีก่อนบทความ

**Independent Test**: สามารถทดสอบได้โดยสร้างหมวดหมู่และใช้งานในบทความ

**Acceptance Scenarios**:

1. **Given** Admin อยู่หน้าจัดการหมวดหมู่, **When** สร้างหมวดหมู่ใหม่, **Then** หมวดหมู่แสดงในรายการและสามารถเลือกใช้ได้
2. **Given** หมวดหมู่มีบทความอยู่, **When** พยายามลบหมวดหมู่, **Then** ระบบแสดงข้อความ error ไม่อนุญาตให้ลบ

---

### User Story 5 - ดูบทความตามหมวดหมู่ (Priority: P2)

ผู้อ่านต้องการดูบทความในหมวดหมู่ที่สนใจ

**Why this priority**: ช่วยให้ผู้ใช้ navigate เนื้อหาตามความสนใจ

**Independent Test**: สามารถทดสอบได้โดยคลิกหมวดหมู่และดูรายการบทความ

**Acceptance Scenarios**:

1. **Given** ผู้ใช้อยู่หน้าแรก, **When** คลิกที่หมวดหมู่ "AI", **Then** เห็นบทความทั้งหมดในหมวดหมู่ AI
2. **Given** ผู้ใช้อยู่ในหน้าหมวดหมู่, **When** หมวดหมู่ไม่มีบทความ, **Then** เห็นข้อความ "ยังไม่มีบทความในหมวดหมู่นี้"

---

### User Story 6 - Admin Login (Priority: P1)

Admin ต้องการเข้าสู่ระบบเพื่อจัดการเนื้อหา

**Why this priority**: เป็น Gateway สำหรับทุก Admin features

**Independent Test**: สามารถทดสอบได้โดย Login และเข้าถึง Dashboard

**Acceptance Scenarios**:

1. **Given** Admin อยู่หน้า Login, **When** ใส่ credentials ถูกต้อง, **Then** Redirect ไปหน้า Dashboard
2. **Given** Admin อยู่หน้า Login, **When** ใส่ credentials ผิด, **Then** เห็น error message และยังอยู่หน้า Login
3. **Given** Login ผิดเกิน 5 ครั้ง, **When** พยายาม Login อีก, **Then** เห็นข้อความ "กรุณารอ 15 นาที"

---

### Edge Cases

- **EC-001**: บทความที่มี Slug ซ้ำ → ระบบต้องแจ้ง error และให้แก้ไข
- **EC-002**: Image URL ที่ไม่สามารถโหลดได้ → แสดง Placeholder image
- **EC-003**: YouTube URL ที่ video ถูกลบ → แสดงข้อความ "Video ไม่พร้อมใช้งาน"
- **EC-004**: Search query ที่มี special characters → ต้อง sanitize และค้นหาได้ปกติ
- **EC-005**: บทความที่มีเนื้อหายาวมาก → ต้อง render ได้โดยไม่กระทบ performance
- **EC-006**: Token หมดอายุขณะ Admin ทำงาน → Redirect ไปหน้า Login พร้อม message

---

## 9. Key Entities (โครงสร้างข้อมูลหลัก)

### 9.1 Article (บทความ)

| Attribute | Description |
|-----------|-------------|
| **id** | Unique identifier |
| **title** | ชื่อบทความ (1-200 chars) |
| **slug** | URL-friendly name (unique) |
| **excerpt** | บทคัดย่อ (1-500 chars) |
| **content** | เนื้อหาบทความ (Rich text) |
| **imageUrl** | URL รูปภาพหลัก (optional) |
| **videoUrl** | YouTube URL (optional) |
| **published** | สถานะการเผยแพร่ (true/false) |
| **publishedAt** | วันที่เผยแพร่ |
| **views** | จำนวนการเข้าชม |
| **category** | หมวดหมู่ (relation to Category) |
| **tags** | Tags (relation to many Tags) |
| **author** | ผู้เขียน (relation to Admin) |
| **createdAt** | วันที่สร้าง |
| **updatedAt** | วันที่แก้ไขล่าสุด |

### 9.2 Category (หมวดหมู่)

| Attribute | Description |
|-----------|-------------|
| **id** | Unique identifier |
| **name** | ชื่อหมวดหมู่ (1-100 chars) |
| **slug** | URL-friendly name (unique) |
| **description** | คำอธิบาย (optional) |
| **articles** | บทความในหมวดหมู่ (relation) |
| **createdAt** | วันที่สร้าง |
| **updatedAt** | วันที่แก้ไขล่าสุด |

### 9.3 Tag

| Attribute | Description |
|-----------|-------------|
| **id** | Unique identifier |
| **name** | ชื่อ Tag (1-50 chars) |
| **slug** | URL-friendly name (unique) |
| **articles** | บทความที่ใช้ Tag นี้ (relation) |
| **createdAt** | วันที่สร้าง |
| **updatedAt** | วันที่แก้ไขล่าสุด |

### 9.4 Admin

| Attribute | Description |
|-----------|-------------|
| **id** | Unique identifier |
| **email** | Email address (unique) |
| **password** | Hashed password |
| **name** | ชื่อแสดง |
| **articles** | บทความที่เขียน (relation) |
| **createdAt** | วันที่สร้าง |
| **updatedAt** | วันที่แก้ไขล่าสุด |

---

## 10. Success Criteria (เกณฑ์ความสำเร็จ)

### Measurable Outcomes

- **SC-001**: ผู้ใช้สามารถค้นหาและอ่านบทความได้ภายใน 3 วินาทีหลังเข้าสู่หน้าแรก
- **SC-002**: Admin สามารถสร้างและเผยแพร่บทความใหม่ได้ภายใน 10 นาที
- **SC-003**: ระบบรองรับ Concurrent users อย่างน้อย 1,000 คนโดยไม่มี Performance degradation
- **SC-004**: Google PageSpeed Insights score ≥ 90 (Mobile & Desktop)
- **SC-005**: ทุกหน้าบทความ Indexed โดย Google ภายใน 7 วันหลังเผยแพร่
- **SC-006**: Uptime ≥ 99.9%
- **SC-007**: Admin สามารถ Login และเข้าถึง Dashboard ได้ภายใน 5 วินาที
- **SC-008**: Search results แสดงภายใน 1 วินาทีหลังจากกด Enter
- **SC-009**: 95% ของผู้ใช้สามารถอ่านบทความได้โดยไม่พบ Error

---

## 11. Assumptions (สมมติฐาน)

- Admin account จะถูกสร้างผ่าน Database seeding (ไม่มีหน้า Register)
- ไม่มีระบบ Comments บนบทความ
- ไม่มีระบบ Newsletter subscription
- ไม่มี Multi-language support ในเวอร์ชันแรก
- Images ถูก host บน CDN ภายนอก (เช่น Cloudinary, Imgur)
- Traffic เริ่มต้นไม่เกิน 10,000 users/day

---

## 12. Out of Scope (นอกขอบเขต)

- ระบบสมาชิก User
- ระบบ Comments/Reviews
- ระบบ Newsletter
- Multi-language support
- Mobile application
- Push notifications
- Social login (OAuth)
- File upload (ใช้ URL เท่านั้น)
- Video hosting (ใช้ YouTube เท่านั้น)
- A/B testing
- Personalized recommendations based on user history
