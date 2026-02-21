# ═══════════════════════════════════════════════════════════════
# Stage 1: Dependencies
# — ติดตั้ง node_modules เฉพาะ production dependencies
#   แยก stage นี้เพื่อใช้ประโยชน์จาก Docker layer cache
#   ถ้า package.json ไม่เปลี่ยน Docker จะใช้ cache layer นี้ซ้ำ
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS deps

WORKDIR /app

# ติดตั้ง libc6-compat สำหรับ Alpine Linux
# จำเป็นสำหรับ native modules บางตัวที่ Next.js ใช้
RUN apk add --no-cache libc6-compat

# Copy package files และติดตั้ง dependencies ทั้งหมด (รวม devDeps สำหรับ build)
COPY package*.json ./
RUN npm ci


# ═══════════════════════════════════════════════════════════════
# Stage 2: Builder
# — Build Next.js application
#   output: 'standalone' (ตั้งใน next.config.js) จะสร้าง .next/standalone/
#   ซึ่งเป็น self-contained server ที่มี node_modules ที่จำเป็นเท่านั้น
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

# copy node_modules จาก stage deps
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# ── Build-time Environment Variables ──
# NEXT_PUBLIC_* จะถูก bake เข้าไปใน JavaScript bundle ตอน build
# ค่าเหล่านี้จึงต้องส่งมาตอน docker build ไม่ใช่ตอน run
# ตัวอย่าง: docker build --build-arg NEXT_PUBLIC_API_URL=https://api.example.com ...
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SITE_NAME

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME

# ปิด Next.js telemetry (การส่งข้อมูลการใช้งาน) ระหว่าง build
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js → สร้าง .next/standalone/ และ .next/static/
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
# รัน Next.js ด้วย user ที่ไม่มีสิทธิ์ root เพื่อความปลอดภัย
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# ── Copy static assets ──
# public/ → ไฟล์ static ที่ serve ตรงๆ เช่น รูปภาพ, favicon
COPY --from=builder /app/public ./public

# ── Copy standalone server ──
# .next/standalone/ มี server.js และ node_modules ที่จำเป็นเท่านั้น
# ทำให้ image เล็กกว่าการ copy node_modules ทั้งหมดมาก
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# ── Copy static files ──
# .next/static/ ต้องอยู่ใน path นี้เพื่อให้ Next.js server หาเจอ
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# เปลี่ยนเป็น non-root user ก่อนรัน
USER nextjs

# ── Runtime Environment Variables ──
# ตัวแปรเหล่านี้ set ได้ตอน docker run (ไม่ต้อง rebuild image)
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
# REVALIDATE_INTERVAL ใช้ใน ISR, set ตอน run ได้เลย
# ENV REVALIDATE_INTERVAL=60

EXPOSE 3000

# รัน standalone server ที่ Next.js สร้างไว้
# server.js อยู่ใน .next/standalone/ ที่เรา copy มา
CMD ["node", "server.js"]
