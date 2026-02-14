# Quickstart Guide: TechNews Platform

**Branch**: `001-tech-news-platform` | **Date**: 2026-02-14

---

## Prerequisites

| Tool | Version | Check Command |
|------|---------|---------------|
| Node.js | 20 LTS | `node --version` |
| pnpm | 8+ | `pnpm --version` |
| PostgreSQL | 15+ | `psql --version` |
| Git | 2.40+ | `git --version` |

---

## Project Setup

### 1. Clone & Install

```bash
# Clone repository
git clone <repo-url>
cd blog

# Install dependencies (both frontend and backend)
pnpm install
```

### 2. Environment Variables

```bash
# Backend (.env)
cp backend/.env.example backend/.env

# Frontend (.env.local)
cp frontend/.env.example frontend/.env.local
```

**Backend `backend/.env`**:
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
```

**Frontend `frontend/.env.local`**:
```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=TechNews
```

### 3. Database Setup

```bash
# Create database
createdb technews

# Run migrations
cd backend
pnpm prisma migrate dev

# Seed initial data
pnpm prisma db seed
```

### 4. Start Development Servers

```bash
# Terminal 1: Backend
cd backend
pnpm dev

# Terminal 2: Frontend
cd frontend
pnpm dev
```

**URLs**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/v1
- Admin Login: http://localhost:3000/admin/login

---

## Default Admin Credentials

| Field | Value |
|-------|-------|
| Email | `admin@technews.local` |
| Password | `Admin123!` |

> ⚠️ **Change password immediately after first login**

---

## Project Structure

```
blog/
├── frontend/              # Next.js App Router
│   ├── app/              # Pages and routes
│   ├── components/       # React components
│   ├── lib/             # Utilities and API client
│   └── types/           # TypeScript types
│
├── backend/              # Express API
│   ├── src/             # Source code
│   │   ├── routes/      # API routes
│   │   ├── controllers/ # Request handlers
│   │   ├── services/    # Business logic
│   │   └── middlewares/ # Express middlewares
│   └── prisma/          # Database schema & migrations
│
├── specs/               # Specifications
│   └── 001-tech-news-platform/
│       ├── spec.md
│       ├── plan.md
│       └── ...
│
└── .specify/            # Project configuration
    └── memory/
        └── constitution.md
```

---

## Common Commands

### Backend

```bash
cd backend

# Development
pnpm dev                    # Start dev server (port 3001)
pnpm build                  # Build for production
pnpm start                  # Start production server

# Database
pnpm prisma studio          # Open Prisma Studio GUI
pnpm prisma migrate dev     # Create & run migrations
pnpm prisma db push         # Push schema changes (dev only)
pnpm prisma generate        # Generate Prisma Client

# Testing
pnpm test                   # Run all tests
pnpm test:watch            # Watch mode
pnpm test:coverage         # Coverage report
```

### Frontend

```bash
cd frontend

# Development
pnpm dev                    # Start dev server (port 3000)
pnpm build                  # Build for production
pnpm start                  # Start production server
pnpm lint                   # Run ESLint

# Testing
pnpm test                   # Run tests
pnpm test:e2e              # E2E tests (Playwright)
```

### Both (from root)

```bash
# Install all dependencies
pnpm install

# Run both servers
pnpm dev

# Lint all
pnpm lint

# Type check all
pnpm typecheck
```

---

## API Testing

### Using cURL

```bash
# Health check
curl http://localhost:3001/api/v1/health

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@technews.local","password":"Admin123!"}' \
  -c cookies.txt

# Get articles (with cookie)
curl http://localhost:3001/api/v1/admin/articles \
  -b cookies.txt

# Public articles (no auth)
curl http://localhost:3001/api/v1/public/articles
```

### Using Postman/Insomnia

Import the OpenAPI spec from `specs/001-tech-news-platform/contracts/api.yaml`

---

## Key Files to Know

| File | Purpose |
|------|---------|
| `backend/prisma/schema.prisma` | Database schema |
| `backend/src/app.ts` | Express app setup |
| `backend/src/routes/index.ts` | API route definitions |
| `frontend/app/layout.tsx` | Root layout |
| `frontend/lib/api.ts` | Axios API client |
| `frontend/types/index.ts` | Shared TypeScript types |

---

## Development Workflow

### 1. Create Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes

- Follow Constitution guidelines (`.specify/memory/constitution.md`)
- Write tests for new functionality
- Run linter before commit

### 3. Commit

```bash
# Format: type(scope): message
git commit -m "feat(articles): add search functionality"
```

**Commit Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance

### 4. Push & PR

```bash
git push origin feature/your-feature-name
```

---

## Troubleshooting

### Database Connection Failed

```bash
# Check PostgreSQL is running
pg_isready

# Check connection string
psql $DATABASE_URL
```

### Port Already in Use

```bash
# Find process using port
lsof -i :3000
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Prisma Client Issues

```bash
# Regenerate client
cd backend
pnpm prisma generate

# Reset database (WARNING: deletes all data)
pnpm prisma migrate reset
```

### Node Modules Issues

```bash
# Clean install
rm -rf node_modules
rm -rf frontend/node_modules
rm -rf backend/node_modules
pnpm install
```

---

## Useful Links

| Resource | URL |
|----------|-----|
| Spec Document | `specs/001-tech-news-platform/spec.md` |
| Implementation Plan | `specs/001-tech-news-platform/plan.md` |
| API Contracts | `specs/001-tech-news-platform/contracts/api.yaml` |
| Constitution | `.specify/memory/constitution.md` |
| Prisma Docs | https://www.prisma.io/docs |
| Next.js Docs | https://nextjs.org/docs |

---

## Next Steps After Setup

1. ✅ Verify both servers are running
2. ✅ Login to admin panel
3. ✅ Create a test category
4. ✅ Create and publish a test article
5. ✅ View article on public site
6. 📋 Run `/speckit.tasks` to see task list

---

**Status**: ✅ Quickstart Complete
