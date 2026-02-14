# Research: TechNews Platform

**Branch**: `001-tech-news-platform` | **Date**: 2026-02-14  
**Input**: Implementation Plan from `plan.md`

---

## Research Overview

เอกสารนี้รวบรวมผลการวิจัยสำหรับ Technology choices และ Best practices ที่ใช้ในโปรเจกต์ TechNews Platform

---

## 1. Rich Text Editor Selection

### Decision: **Tiptap**

### Rationale

| Criteria | Tiptap | Slate | Quill |
|----------|:------:|:-----:|:-----:|
| React 18+ Support | ✅ | ✅ | ⚠️ |
| TypeScript | ✅ Native | ✅ Native | ❌ |
| Extensibility | ✅ High | ✅ High | ⚠️ Medium |
| Bundle Size | ~50KB | ~150KB | ~40KB |
| YouTube Embed | ✅ Extension | ⚠️ Custom | ⚠️ Custom |
| Code Blocks | ✅ Built-in | ⚠️ Custom | ⚠️ Plugin |
| Learning Curve | Medium | High | Low |
| Maintenance | Active | Active | Moderate |

### Alternatives Considered

1. **Slate.js**: More flexible but higher learning curve, larger bundle
2. **Quill**: Simpler but outdated React support, TypeScript issues
3. **Draft.js**: Facebook deprecated, not recommended for new projects
4. **ProseMirror**: Lower-level, Tiptap is built on top of it

### Implementation Notes

```typescript
// Required packages
"@tiptap/react": "^2.x"
"@tiptap/starter-kit": "^2.x"
"@tiptap/extension-link": "^2.x"
"@tiptap/extension-image": "^2.x"
"@tiptap/extension-youtube": "^2.x"
"@tiptap/extension-code-block-lowlight": "^2.x"
```

---

## 2. Slug Generation

### Decision: **slugify** library

### Rationale

- รองรับ Unicode (Thai characters → transliterate)
- Lightweight (~2KB)
- Well-maintained
- Customizable options

### Implementation

```typescript
import slugify from 'slugify';

const generateSlug = (title: string): string => {
  return slugify(title, {
    lower: true,
    strict: true,
    locale: 'th'
  });
};

// Example: "AI เปลี่ยนโลก 2025" → "ai-epliyn-lok-2025"
```

### Uniqueness Check

```typescript
const ensureUniqueSlug = async (baseSlug: string): Promise<string> => {
  let slug = baseSlug;
  let counter = 1;
  
  while (await prisma.article.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  
  return slug;
};
```

---

## 3. JWT Authentication Best Practices

### Decision: **jose** library (for Edge Runtime compatibility)

### Rationale

| Library | Edge Runtime | Size | TypeScript |
|---------|:------------:|:----:|:----------:|
| jose | ✅ | 10KB | ✅ Native |
| jsonwebtoken | ❌ | 50KB | ⚠️ @types |
| jwt-simple | ❌ | 5KB | ❌ |

### Token Strategy

```typescript
// Access Token: Short-lived, in httpOnly cookie
const ACCESS_TOKEN_EXPIRY = '24h';

// Refresh Token: Long-lived, in httpOnly cookie
const REFRESH_TOKEN_EXPIRY = '7d';

// JWT Payload
interface JWTPayload {
  sub: string;      // Admin ID
  email: string;
  iat: number;
  exp: number;
}
```

### Cookie Configuration

```typescript
const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge: 24 * 60 * 60 * 1000 // 24 hours
};
```

---

## 4. HTML Sanitization

### Decision: **isomorphic-dompurify**

### Rationale

- Works in both Node.js and Browser (isomorphic)
- Battle-tested security
- Configurable allowed tags/attributes
- Active maintenance

### Configuration

```typescript
import DOMPurify from 'isomorphic-dompurify';

const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'em', 'u', 's',
  'h1', 'h2', 'h3',
  'ul', 'ol', 'li',
  'blockquote', 'pre', 'code',
  'a', 'img', 'iframe'
];

const ALLOWED_ATTR = [
  'href', 'target', 'rel',           // Links
  'src', 'alt', 'width', 'height',   // Images
  'src', 'frameborder', 'allowfullscreen' // YouTube iframe
];

const sanitizeContent = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false
  });
};
```

---

## 5. YouTube URL Parsing

### Decision: Custom regex patterns

### Implementation

```typescript
const YOUTUBE_PATTERNS = [
  /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
];

const extractYouTubeId = (url: string): string | null => {
  for (const pattern of YOUTUBE_PATTERNS) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

const getEmbedUrl = (videoId: string): string => {
  return `https://www.youtube.com/embed/${videoId}`;
};

// Zod validation
const youtubeUrlSchema = z.string().refine(
  (url) => extractYouTubeId(url) !== null,
  { message: 'ต้องเป็น YouTube URL ที่ถูกต้อง' }
);
```

---

## 6. Database Indexing Strategy

### Decision: Strategic indexes based on query patterns

### Indexes Required

```prisma
model Article {
  // Primary queries
  slug        String   @unique        // URL lookup
  published   Boolean  @default(false)
  publishedAt DateTime?
  categoryId  String
  
  // Composite indexes
  @@index([published, publishedAt(sort: Desc)]) // Homepage listing
  @@index([categoryId, published])               // Category pages
  @@index([published, views(sort: Desc)])        // Popular articles
}

model Category {
  slug String @unique
}

model Tag {
  slug String @unique
}

model Admin {
  email String @unique
}
```

### Full-Text Search

```sql
-- PostgreSQL full-text search index
CREATE INDEX article_search_idx ON "Article" 
USING GIN (to_tsvector('simple', title || ' ' || content));
```

---

## 7. Image Handling Best Practices

### Decision: URL validation + next/image optimization

### URL Validation

```typescript
const imageUrlSchema = z.string().url().refine(
  (url) => {
    const validExtensions = /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i;
    const validProtocols = /^https?:\/\//;
    return validProtocols.test(url) && validExtensions.test(url);
  },
  { message: 'ต้องเป็น URL รูปภาพที่ถูกต้อง (jpg, png, webp, gif)' }
);
```

### Next.js Image Config

```typescript
// next.config.js
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' } // Allow all HTTPS images
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  }
};
```

### Fallback Strategy

```typescript
const ArticleImage: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [error, setError] = useState(false);
  
  if (error || !src) {
    return <PlaceholderImage alt={alt} />;
  }
  
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={450}
      onError={() => setError(true)}
      placeholder="blur"
      blurDataURL={BLUR_DATA_URL}
    />
  );
};
```

---

## 8. Search Implementation

### Decision: PostgreSQL Full-Text Search (FTS)

### Rationale

| Option | Complexity | Cost | Performance |
|--------|:----------:|:----:|:-----------:|
| PostgreSQL FTS | Low | Free | Good for <100K articles |
| Elasticsearch | High | $$ | Excellent |
| Algolia | Medium | $$$ | Excellent |
| Meilisearch | Medium | Free | Very Good |

**Decision**: PostgreSQL FTS เหมาะสมกับขนาดโปรเจกต์ รองรับการขยายในอนาคต

### Implementation

```typescript
// Search service
const searchArticles = async (query: string, page: number, limit: number) => {
  const results = await prisma.$queryRaw`
    SELECT id, title, slug, excerpt, 
           ts_rank(
             to_tsvector('simple', title || ' ' || content),
             plainto_tsquery('simple', ${query})
           ) AS relevance
    FROM "Article"
    WHERE published = true
      AND to_tsvector('simple', title || ' ' || content) 
          @@ plainto_tsquery('simple', ${query})
    ORDER BY relevance DESC, "publishedAt" DESC
    LIMIT ${limit}
    OFFSET ${(page - 1) * limit}
  `;
  
  return results;
};
```

---

## 9. Caching Strategy

### Decision: Layered caching approach

### Layers

| Layer | Tool | TTL | Use Case |
|-------|------|:---:|----------|
| **CDN** | Vercel Edge | 60s | Static assets, images |
| **ISR** | Next.js | 60s | Article pages |
| **API** | HTTP headers | 60s | Public API responses |
| **DB** | Prisma | - | Connection pooling |

### Implementation

```typescript
// Next.js ISR
export const revalidate = 60;

// Express cache headers
app.get('/api/v1/public/articles', (req, res) => {
  res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  // ...
});
```

---

## 10. Error Handling Patterns

### Decision: Centralized error handling with custom error classes

### Error Classes

```typescript
class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// Specific errors
class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource.toUpperCase()}_NOT_FOUND`, `ไม่พบ${resource}ที่ต้องการ`);
  }
}

class ValidationError extends AppError {
  constructor(details: unknown) {
    super(400, 'VALIDATION_ERROR', 'ข้อมูลไม่ถูกต้อง', details);
  }
}

class UnauthorizedError extends AppError {
  constructor() {
    super(401, 'UNAUTHORIZED', 'กรุณาเข้าสู่ระบบ');
  }
}
```

### Error Handler Middleware

```typescript
const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details
      }
    });
  }

  // Log unexpected errors
  console.error('Unexpected error:', err);
  
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'เกิดข้อผิดพลาดภายในระบบ'
    }
  });
};
```

---

## 11. Logging Strategy

### Decision: **pino** for structured logging

### Rationale

| Library | Performance | JSON | Size |
|---------|:-----------:|:----:|:----:|
| pino | ✅ Fastest | ✅ | 15KB |
| winston | ⚠️ | ✅ | 100KB |
| bunyan | ⚠️ | ✅ | 50KB |

### Configuration

```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label })
  },
  redact: ['password', 'token', 'authorization']
});

// Request logging middleware
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: Date.now() - start,
      userAgent: req.get('user-agent')
    });
  });
  
  next();
};
```

---

## 12. Rate Limiting

### Decision: **express-rate-limit** + **rate-limit-redis** (optional)

### Configuration

```typescript
import rateLimit from 'express-rate-limit';

// General API limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // 100 requests per window
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'คำขอมากเกินไป กรุณารอสักครู่'
    }
  }
});

// Strict limit for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT',
      message: 'ลองใหม่อีกครั้งใน 15 นาที'
    }
  }
});

app.use('/api/v1', apiLimiter);
app.use('/api/v1/auth/login', authLimiter);
```

---

## Summary

| Area | Decision | Package |
|------|----------|---------|
| Rich Text Editor | Tiptap | `@tiptap/react` |
| Slug Generation | slugify | `slugify` |
| JWT | jose | `jose` |
| HTML Sanitization | isomorphic-dompurify | `isomorphic-dompurify` |
| Search | PostgreSQL FTS | Built-in |
| Logging | pino | `pino` |
| Rate Limiting | express-rate-limit | `express-rate-limit` |
| Validation | Zod | `zod` |

---

**Status**: ✅ Research Complete - No NEEDS CLARIFICATION remaining
