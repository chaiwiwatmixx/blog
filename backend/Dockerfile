# ═══════════════════════════════════════════════════════════════
# Stage 1: Builder
# — ติดตั้ง dependencies ทั้งหมด (รวม devDeps), generate Prisma Client,
#   แล้ว compile TypeScript → JavaScript
# ═══════════════════════════════════════════════════════════════
FROM node:20-alpine AS builder

WORKDIR /app

# ── Copy package files ก่อน เพื่อใช้ประโยชน์จาก Docker layer cache ──
# ถ้า dependencies ไม่เปลี่ยน Docker จะข้าม npm ci ใน build ครั้งถัดไป
COPY package*.json ./

# npm ci ติดตั้ง dependencies ตาม package-lock.json เป๊ะๆ
# เหมาะสำหรับ CI/CD environment
RUN npm ci

# ── Copy source files ──
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

# generate Prisma Client จาก schema.prisma
# ต้องทำก่อน tsc เพราะ TypeScript ต้องการ type definitions ที่ Prisma สร้างขึ้น
RUN npx prisma generate

# compile TypeScript ทั้งหมดออกมาใน dist/
# rootDir = "." → src/app.ts คอมไพล์เป็น dist/src/app.js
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

# ── ติดตั้งเฉพาะ production dependencies ──
# --omit=dev จะ skip devDependencies ทำให้ image เล็กลงอย่างมาก
COPY package*.json ./
RUN npm ci --omit=dev

# ── Copy Prisma files ──
# schema.prisma ใช้ตอนรัน prisma migrate deploy
# migrations/ เก็บ SQL files สำหรับ migrate
COPY prisma ./prisma

# ── Copy compiled JavaScript จาก builder stage ──
# ดึงเฉพาะ dist/ มา ไม่ต้องเอา TypeScript source มาด้วย
COPY --from=builder /app/dist ./dist

# re-generate Prisma Client ใน node_modules ชุด production
# จำเป็นต้องทำใหม่เพราะ node_modules ใน stage นี้เป็นชุดใหม่ที่เพิ่งติดตั้ง
RUN npx prisma generate

# ── Security: รันด้วย non-root user ──
# Alpine มี user "node" built-in อยู่แล้ว ใช้ได้เลย
USER node

# ประกาศ port ที่ application ฟัง (ค่า default จาก src/app.ts คือ 8080)
EXPOSE 8080

# ── คำสั่งรัน container ──
# รัน database migration ก่อนเสมอ แล้วค่อย start server
# prisma migrate deploy: apply pending migrations (safe สำหรับ production)
# node dist/src/app.js: start Express server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/app.js"]
