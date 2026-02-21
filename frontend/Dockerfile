# ═══════════════════════════════════════════════════════════════
# Build context: . (project root)
# เหตุผล: package-lock.json อยู่ที่ root เพราะใช้ npm workspaces
# ทั้ง backend/, frontend/, shared/ ใช้ lock file เดียวกัน
# ═══════════════════════════════════════════════════════════════

# ═══════════════════════════════════════════════════════════════
# Stage 1: Dependencies
# — ติดตั้ง node_modules ทั้งหมดจาก root workspace
#   แยก stage นี้เพื่อใช้ประโยชน์จาก Docker layer cache
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS deps

WORKDIR /app

# ติดตั้ง libc6-compat สำหรับ Alpine Linux
RUN apk add --no-cache libc6-compat

# Copy workspace manifests ทั้งหมดก่อน (เพื่อ cache layer)
# npm ci ต้องการ package.json ของทุก workspace ใน workspaces array
COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json  ./backend/package.json
COPY shared/package.json   ./shared/package.json

# Install all workspace dependencies from root lock file
RUN npm ci


# ═══════════════════════════════════════════════════════════════
# Stage 2: Builder
# — Build Next.js application
#   output: 'standalone' (ตั้งใน next.config.js) จะสร้าง .next/standalone/
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

# copy hoisted node_modules จาก stage deps (อยู่ที่ root /app/node_modules)
COPY --from=deps /app/node_modules ./node_modules

# Copy frontend source (และ root package.json สำหรับ workspace resolution)
COPY package.json ./
COPY frontend/ ./frontend/
COPY shared/   ./shared/

# ── Build-time Environment Variables ──
# NEXT_PUBLIC_* จะถูก bake เข้าไปใน JavaScript bundle ตอน build
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SITE_NAME

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js จาก frontend directory
WORKDIR /app/frontend
RUN npm run build


# ═══════════════════════════════════════════════════════════════
# Stage 3: Runner (Production)
# — image สุดท้ายที่เล็กที่สุด ประกอบด้วย:
#   1. .next/standalone/ — minimal server + node_modules เท่าที่ต้องการ
#   2. .next/static/     — compiled CSS, JS, assets
#   3. public/           — static files (images, icons, etc.)
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# ── Security: สร้าง non-root user ──
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# ── Copy standalone server bundle ──
# outputFileTracingRoot: '../' ทำให้ standalone structure ย้ายมาอยู่ที่ /app/frontend/
# standalone จะมี node_modules ที่จำเป็นรวมอยู่ด้วย
COPY --from=builder --chown=nextjs:nodejs /app/frontend/.next/standalone ./

# ── Copy static files ไปวางใน path ที่ server.js คาดหวัง ──
COPY --from=builder --chown=nextjs:nodejs /app/frontend/.next/static     ./frontend/.next/static

# ── Copy public assets ──
COPY --from=builder /app/frontend/public ./frontend/public

USER nextjs

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

EXPOSE 3000

# server.js อยู่ที่ /app/frontend/server.js (เพราะ outputFileTracingRoot = '../')
CMD ["node", "frontend/server.js"]
