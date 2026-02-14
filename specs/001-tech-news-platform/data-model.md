# Data Model: TechNews Platform

**Branch**: `001-tech-news-platform` | **Date**: 2026-02-14  
**Input**: Feature Specification + Constitution

---

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    Admin    │       │   Article   │       │  Category   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id          │◄──────│ authorId    │       │ id          │
│ email       │       │ categoryId  │──────►│ name        │
│ password    │       │ title       │       │ slug        │
│ name        │       │ slug        │       │ description │
│ createdAt   │       │ excerpt     │       │ createdAt   │
│ updatedAt   │       │ content     │       │ updatedAt   │
└─────────────┘       │ imageUrl    │       └─────────────┘
                      │ videoUrl    │
                      │ published   │       ┌─────────────┐
                      │ publishedAt │       │     Tag     │
                      │ views       │       ├─────────────┤
                      │ createdAt   │       │ id          │
                      │ updatedAt   │       │ name        │
                      └──────┬──────┘       │ slug        │
                             │              │ createdAt   │
                             │              │ updatedAt   │
                             │              └──────┬──────┘
                             │                     │
                             │  ┌──────────────┐   │
                             └─►│ ArticleTag   │◄──┘
                                │ (Join Table) │
                                ├──────────────┤
                                │ articleId    │
                                │ tagId        │
                                └──────────────┘
```

---

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// Admin - ผู้ดูแลระบบ
// ============================================
model Admin {
  id        String    @id @default(cuid())
  email     String    @unique
  password  String    // bcrypt hashed, cost factor 12
  name      String
  
  // Relations
  articles  Article[]
  
  // Timestamps
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  
  @@map("admins")
}

// ============================================
// Category - หมวดหมู่บทความ
// ============================================
model Category {
  id          String    @id @default(cuid())
  name        String    @db.VarChar(100)
  slug        String    @unique @db.VarChar(120)
  description String?   @db.Text
  
  // Relations
  articles    Article[]
  
  // Timestamps
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@map("categories")
}

// ============================================
// Tag - แท็กบทความ
// ============================================
model Tag {
  id        String       @id @default(cuid())
  name      String       @db.VarChar(50)
  slug      String       @unique @db.VarChar(60)
  
  // Relations
  articles  ArticleTag[]
  
  // Timestamps
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
  
  @@map("tags")
}

// ============================================
// Article - บทความ
// ============================================
model Article {
  id          String       @id @default(cuid())
  title       String       @db.VarChar(200)
  slug        String       @unique @db.VarChar(250)
  excerpt     String       @db.VarChar(500)
  content     String       @db.Text
  imageUrl    String?      @db.VarChar(2000)
  videoUrl    String?      @db.VarChar(500) // YouTube URL only
  
  // Status
  published   Boolean      @default(false)
  publishedAt DateTime?
  views       Int          @default(0)
  
  // Relations
  categoryId  String
  category    Category     @relation(fields: [categoryId], references: [id])
  
  authorId    String
  author      Admin        @relation(fields: [authorId], references: [id])
  
  tags        ArticleTag[]
  
  // Timestamps
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
  
  // Indexes
  @@index([published, publishedAt(sort: Desc)])
  @@index([categoryId, published])
  @@index([published, views(sort: Desc)])
  @@index([authorId])
  
  @@map("articles")
}

// ============================================
// ArticleTag - Join table สำหรับ Many-to-Many
// ============================================
model ArticleTag {
  articleId String
  article   Article @relation(fields: [articleId], references: [id], onDelete: Cascade)
  
  tagId     String
  tag       Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)
  
  @@id([articleId, tagId])
  @@map("article_tags")
}
```

---

## Entity Details

### 1. Admin

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, CUID | Unique identifier |
| `email` | String | Unique | Email สำหรับ login |
| `password` | String | Required | bcrypt hash (cost 12) |
| `name` | String | Required | ชื่อแสดงผล |
| `createdAt` | DateTime | Auto | วันที่สร้าง |
| `updatedAt` | DateTime | Auto | วันที่แก้ไขล่าสุด |

**Validation Rules**:
- `email`: Valid email format, unique
- `password`: Min 8 characters, must contain letter + number
- `name`: 1-100 characters

---

### 2. Category

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, CUID | Unique identifier |
| `name` | String | Required, 1-100 chars | ชื่อหมวดหมู่ |
| `slug` | String | Unique, kebab-case | URL-friendly name |
| `description` | String? | Optional | คำอธิบายหมวดหมู่ |
| `createdAt` | DateTime | Auto | วันที่สร้าง |
| `updatedAt` | DateTime | Auto | วันที่แก้ไขล่าสุด |

**Validation Rules**:
- `name`: 1-100 characters, unique
- `slug`: Lowercase, kebab-case, auto-generated from name

**Business Rules**:
- ห้ามลบหมวดหมู่ที่มีบทความอยู่

---

### 3. Tag

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, CUID | Unique identifier |
| `name` | String | Required, 1-50 chars | ชื่อ Tag |
| `slug` | String | Unique, kebab-case | URL-friendly name |
| `createdAt` | DateTime | Auto | วันที่สร้าง |
| `updatedAt` | DateTime | Auto | วันที่แก้ไขล่าสุด |

**Validation Rules**:
- `name`: 1-50 characters
- `slug`: Lowercase, kebab-case, auto-generated from name

**Business Rules**:
- เมื่อลบ Tag จะถูกถอดออกจากบทความที่ใช้อยู่ (Cascade delete on join table)

---

### 4. Article

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | String | PK, CUID | Unique identifier |
| `title` | String | Required, 1-200 chars | ชื่อบทความ |
| `slug` | String | Unique, kebab-case | URL สำหรับบทความ |
| `excerpt` | String | Required, 1-500 chars | บทคัดย่อ |
| `content` | Text | Required | เนื้อหา (sanitized HTML) |
| `imageUrl` | String? | Valid URL | URL รูปภาพหลัก |
| `videoUrl` | String? | YouTube URL only | URL วิดีโอ |
| `published` | Boolean | Default: false | สถานะเผยแพร่ |
| `publishedAt` | DateTime? | Auto on publish | วันที่เผยแพร่ |
| `views` | Int | Default: 0 | จำนวนการเข้าชม |
| `categoryId` | String | FK, Required | หมวดหมู่ |
| `authorId` | String | FK, Required | ผู้เขียน |
| `createdAt` | DateTime | Auto | วันที่สร้าง |
| `updatedAt` | DateTime | Auto | วันที่แก้ไขล่าสุด |

**Validation Rules**:
- `title`: 1-200 characters
- `slug`: Lowercase, kebab-case, unique
- `excerpt`: 1-500 characters
- `content`: Required, sanitized with DOMPurify
- `imageUrl`: Valid URL (jpg, png, webp, gif)
- `videoUrl`: YouTube URL only (validated with regex)

**Business Rules**:
- Slug auto-generated from title, can be edited
- `publishedAt` set automatically when `published` changes to true
- Views increment via API call, not on page load (prevent abuse)

---

### 5. ArticleTag (Join Table)

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `articleId` | String | PK, FK | Reference to Article |
| `tagId` | String | PK, FK | Reference to Tag |

**Cascade Rules**:
- Delete article → Delete all ArticleTag rows
- Delete tag → Delete all ArticleTag rows

---

## State Transitions

### Article Status

```
┌─────────┐    publish()    ┌───────────┐
│  Draft  │ ───────────────► │ Published │
└─────────┘                  └───────────┘
     ▲                            │
     │         unpublish()        │
     └────────────────────────────┘
```

| Action | From | To | Side Effects |
|--------|------|-----|--------------|
| `create` | - | Draft | Set `createdAt` |
| `publish` | Draft | Published | Set `publishedAt = now()` |
| `unpublish` | Published | Draft | Keep `publishedAt` (for history) |
| `update` | Any | Same | Set `updatedAt` |
| `delete` | Any | - | Hard delete (with cascade) |

---

## TypeScript Interfaces

```typescript
// types/entities.ts

interface Admin {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    articles: number;
  };
}

interface Tag {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    articles: number;
  };
}

interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  videoUrl: string | null;
  published: boolean;
  publishedAt: Date | null;
  views: number;
  categoryId: string;
  category?: Category;
  authorId: string;
  author?: Admin;
  tags?: Tag[];
  createdAt: Date;
  updatedAt: Date;
}

// Input DTOs
interface CreateArticleInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  categoryId: string;
  tagIds?: string[];
}

interface UpdateArticleInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  categoryId?: string;
  tagIds?: string[];
}

interface CreateCategoryInput {
  name: string;
  slug?: string;
  description?: string;
}

interface CreateTagInput {
  name: string;
}
```

---

## Database Seed Data

```typescript
// prisma/seed.ts

const categories = [
  { name: 'AI & Machine Learning', slug: 'ai-machine-learning', description: 'ข่าวและบทความเกี่ยวกับ AI' },
  { name: 'Software Development', slug: 'software-development', description: 'การพัฒนาซอฟต์แวร์' },
  { name: 'Hardware & Gadgets', slug: 'hardware-gadgets', description: 'อุปกรณ์และเทคโนโลยีใหม่' },
  { name: 'Startup & Business', slug: 'startup-business', description: 'ข่าวสตาร์ทอัพและธุรกิจเทค' },
  { name: 'Security & Privacy', slug: 'security-privacy', description: 'ความปลอดภัยและความเป็นส่วนตัว' },
];

const tags = [
  { name: 'ChatGPT', slug: 'chatgpt' },
  { name: 'React', slug: 'react' },
  { name: 'TypeScript', slug: 'typescript' },
  { name: 'Startup', slug: 'startup' },
  { name: 'Cloud', slug: 'cloud' },
  { name: 'Apple', slug: 'apple' },
  { name: 'Google', slug: 'google' },
  { name: 'Open Source', slug: 'open-source' },
];

const admin = {
  email: 'admin@technews.local',
  password: 'hashed_password_here', // bcrypt hash
  name: 'Admin',
};
```

---

## Migration Notes

1. **Initial Migration**: Create all tables with indexes
2. **Full-Text Search**: Add PostgreSQL FTS index after initial setup

```sql
-- Add full-text search index
CREATE INDEX IF NOT EXISTS article_search_idx 
ON articles USING GIN (
  to_tsvector('simple', title || ' ' || COALESCE(excerpt, '') || ' ' || content)
);
```

---

**Status**: ✅ Data Model Complete
