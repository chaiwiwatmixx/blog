# ═══════════════════════════════════════════════════════════════
# Build context: . (project root)
# เหตุผล: package-lock.json อยู่ที่ root เพราะใช้ npm workspaces
# ทั้ง backend/, frontend/, shared/ ใช้ lock file เดียวกัน
# ═══════════════════════════════════════════════════════════════

# ═══════════════════════════════════════════════════════════════
# Stage 1: Builder
# — ติดตั้ง dependencies ทั้งหมด (รวม devDeps), generate Prisma Client,
#   แล้ว compile TypeScript → JavaScript
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

# ติดตั้ง openssl ที่ Prisma ต้องการ
RUN apk add --no-cache openssl

# ── Copy workspace manifests ก่อน เพื่อใช้ประโยชน์จาก Docker layer cache ──
# npm workspaces ต้องการ package.json ของทุก workspace จึงจะ install ได้ถูกต้อง
# package-lock.json อยู่ที่ root เพียงที่เดียว (npm workspaces pattern)
COPY package.json package-lock.json ./
COPY backend/package.json  ./backend/package.json
COPY shared/package.json   ./shared/package.json
COPY frontend/package.json ./frontend/package.json

# npm ci ติดตั้ง dependencies ทุก workspace จาก root lock file
RUN npm ci

# ── Copy backend source files ──
COPY backend/tsconfig.json ./backend/
COPY backend/prisma        ./backend/prisma
COPY backend/src           ./backend/src

# generate Prisma Client จาก schema.prisma
# ต้องทำก่อน tsc เพราะ TypeScript ต้องการ type definitions ที่ Prisma สร้างขึ้น
WORKDIR /app/backend
RUN npx prisma generate

# compile TypeScript → dist/
# rootDir="." ใน backend/tsconfig.json → src/app.ts → dist/src/app.js
RUN npm run build


# ═══════════════════════════════════════════════════════════════
# Stage 2: Production
# — เริ่ม image ใหม่ที่สะอาด มีแค่ production deps + compiled JS
#   ไม่มี TypeScript, tsx, jest, หรือ source .ts ติดมาด้วย
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS production

WORKDIR /app

# ตั้งค่า production mode ให้ Express และ library ต่างๆ ปรับพฤติกรรมให้เหมาะกับ production
ENV NODE_ENV=production

# ติดตั้ง openssl ที่ Prisma ต้องการ (Alpine ไม่มีมาให้ by default)
RUN apk add --no-cache openssl

# ── Copy workspace manifests และติดตั้งเฉพาะ production dependencies ──
COPY package.json package-lock.json ./
COPY backend/package.json  ./backend/package.json
COPY shared/package.json   ./shared/package.json
COPY frontend/package.json ./frontend/package.json
RUN npm ci --omit=dev

# ── Copy Prisma files ──
# schema.prisma ใช้ตอนรัน prisma migrate deploy
# migrations/ เก็บ SQL files สำหรับ migrate
COPY backend/prisma ./backend/prisma

# ── Copy compiled JavaScript จาก builder stage ──
COPY --from=builder /app/backend/dist ./backend/dist

# re-generate Prisma Client ใน production node_modules (รันเป็น root ขณะ build)
# จากนั้น chown engines directory ให้ node user สามารถ query schema ตอน runtime ได้
WORKDIR /app/backend
RUN npx prisma generate \
    && chown -R node:node /app/node_modules/@prisma /app/node_modules/.prisma 2>/dev/null || true

# ── Security: รันด้วย non-root user ──
USER node

EXPOSE 8080

# ── Startup sequence ──
# 1. prisma migrate deploy  — apply pending SQL migrations (idempotent, safe in production)
# 2. node dist/prisma/seed.js — สร้างข้อมูลเริ่มต้น: admin, categories, tags, articles, courses
#                               (seed เขียนแบบ idempotent ด้วย upsert/findUnique ก่อน create)
# 3. node dist/src/app.js   — start Express API server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/prisma/seed.js && node dist/src/app.js"]
