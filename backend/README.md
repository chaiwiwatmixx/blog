# TechNews Platform - Backend API

Backend API สำหรับระบบ TechNews Platform - เว็บไซต์ข่าวและบทความเทคโนโลยี

## ภาพรวม

Backend นี้พัฒนาด้วย **Node.js + Express + TypeScript** พร้อมด้วยฐานข้อมูล **PostgreSQL** และ ORM **Prisma**

## เทคโนโลยีที่ใช้

| เทคโนโลยี | รายละเอียด |
|-----------|-------------|
| Node.js | 20 LTS |
| Express | 4.x - Web Framework |
| TypeScript | 5.x |
| Prisma | 5.x - ORM |
| PostgreSQL | 15+ - Database |
| JWT (jose) | Authentication |
| bcrypt | Password hashing |
| Pino | Logging |
| Helmet | Security headers |
| Zod | Validation |

## โครงสร้างโปรเจกต์

```
backend/
├── prisma/              # Database schema & migrations
│   ├── schema.prisma    # Database models
│   ├── migrations/      # Migration files
│   └── seed.ts          # Seed data
│
├── src/
│   ├── app.ts           # Express app setup
│   ├── index.ts         # Entry point
│   │
│   ├── routes/          # API routes
│   │   ├── index.ts     # Route aggregator
│   │   ├── auth.ts      # Auth routes
│   │   ├── articles.ts  # Article CRUD
│   │   ├── categories.ts # Category CRUD
│   │   ├── tags.ts      # Tag CRUD
│   │   └── public.ts    # Public API
│   │
│   ├── controllers/     # Request handlers
│   │   ├── authController.ts
│   │   ├── articleController.ts
│   │   ├── categoryController.ts
│   │   ├── tagController.ts
│   │   └── publicController.ts
│   │
│   ├── services/        # Business logic
│   │   ├── authService.ts
│   │   ├── articleService.ts
│   │   ├── categoryService.ts
│   │   ├── tagService.ts
│   │   ├── publicService.ts
│   │   └── searchService.ts
│   │
│   ├── middlewares/     # Express middlewares
│   │   ├── auth.ts      # Authentication
│   │   ├── errorHandler.ts
│   │   ├── rateLimiter.ts
│   │   ├── requestLogger.ts
│   │   └── validate.ts
│   │
│   ├── validators/      # Zod schemas
│   │   ├── article.ts
│   │   ├── category.ts
│   │   ├── tag.ts
│   │   └── auth.ts
│   │
│   ├── utils/           # Utilities
│   │   ├── logger.ts    # Pino logger
│   │   ├── jwt.ts       # JWT functions
│   │   ├── password.ts  # bcrypt functions
│   │   ├── response.ts  # Response format
│   │   ├── slug.ts      # Slugify
│   │   ├── sanitize.ts  # DOMPurify
│   │   └── youtube.ts   # YouTube URL parser
│   │
│   └── types/           # TypeScript types
│
└── tests/               # Test files
    ├── unit/
    └── integration/
```

## การติดตั้ง

### 1. ติดตั้ง dependencies

```bash
cd backend
npm install
```

### 2. ตั้งค่า Environment Variables

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env`:

```env
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/technews?schema=public"

# JWT
JWT_SECRET="your-super-secret-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-chars"

# Server
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGIN="http://localhost:3000"

# Logging (optional)
LOG_LEVEL=debug  # debug, info, warn, error
```

### 3. Setup Database

```bash
# สร้าง database
npx prisma migrate dev

# Seed initial data
npx prisma db seed
```

### 4. เริ่ม Development Server

```bash
npm run dev
```

Server จะทำงานที่ `http://localhost:3001`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login` | Admin login |
| POST | `/api/v1/auth/logout` | Admin logout |
| GET | `/api/v1/auth/me` | Get current admin |

### Articles (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/articles` | List all articles |
| POST | `/api/v1/admin/articles` | Create article |
| GET | `/api/v1/admin/articles/:id` | Get article by ID |
| PUT | `/api/v1/admin/articles/:id` | Update article |
| DELETE | `/api/v1/admin/articles/:id` | Delete article |
| POST | `/api/v1/admin/articles/:id/publish` | Publish article |
| POST | `/api/v1/admin/articles/:id/unpublish` | Unpublish article |

### Categories (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/categories` | List all categories |
| POST | `/api/v1/admin/categories` | Create category |
| PUT | `/api/v1/admin/categories/:id` | Update category |
| DELETE | `/api/v1/admin/categories/:id` | Delete category |

### Tags (Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/tags` | List all tags |
| POST | `/api/v1/admin/tags` | Create tag |
| PUT | `/api/v1/admin/tags/:id` | Update tag |
| DELETE | `/api/v1/admin/tags/:id` | Delete tag |

### Public API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/public/articles` | List published articles |
| GET | `/api/v1/public/articles/:slug` | Get article by slug |
| POST | `/api/v1/public/articles/:slug/view` | Increment view count |
| GET | `/api/v1/public/search` | Search articles |
| GET | `/api/v1/public/categories` | List all categories |
| GET | `/api/v1/public/tags` | List all tags |

## Scripts

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:migrate       # Run migrations
npm run db:migrate:deploy # Deploy migrations
npm run db:seed          # Seed database
npm run db:studio        # Open Prisma Studio

# Linting
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues

# Testing
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Run tests with coverage
```

## Logging System

ระบบใช้ **Pino** สำหรับ logging พร้อมด้วยคุณสมบัติ:

- **Request Logging**: บันทึกทุก HTTP request พร้อม response time
- **Admin Action Logging**: บันทึกการกระทำของ admin (CRUD operations)
- **Auth Event Logging**: บันทึก login/logout events
- **Structured Logging**: JSON format สำหรับ production
- **Sensitive Data Redaction**: ซ่อนข้อมูลสำคัญ (password, token)

### Log Levels

- `debug`: Development debugging
- `info`: General information
- `warn`: Warnings
- `error`: Errors

ตั้งค่า log level ผ่าน environment variable `LOG_LEVEL`

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ARTICLE_NOT_FOUND",
    "message": "ไม่พบบทความที่ต้องการ"
  }
}
```

## Security Features

- ✅ **Helmet**: Security headers (CSP, HSTS, etc.)
- ✅ **CORS**: Cross-origin resource sharing
- ✅ **Rate Limiting**: ป้องกัน brute force attacks
- ✅ **Input Sanitization**: DOMPurify สำหรับ HTML content
- ✅ **Password Hashing**: bcrypt with cost factor 12
- ✅ **JWT in httpOnly Cookies**: ป้องกัน XSS
- ✅ **Structured Logging**: บันทึกทุก request และ admin action

## Default Admin Credentials

```
Email: admin@technews.local
Password: Admin123!
```

⚠️ **ควรเปลี่ยนรหัสผ่านทันทีหลังจาก login ครั้งแรก**

## License

MIT
