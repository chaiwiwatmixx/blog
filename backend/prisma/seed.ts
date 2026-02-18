import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_ADMIN_EMAIL = 'admin@technews.local';
const DEFAULT_ADMIN_NAME = 'Admin';
const DEFAULT_ADMIN_PASSWORD = 'admin12345';

const categories = [
  {
    name: 'AI & Machine Learning',
    slug: 'ai-machine-learning',
    description: 'ข่าวและบทความเกี่ยวกับ AI',
  },
  {
    name: 'Software Development',
    slug: 'software-development',
    description: 'การพัฒนาซอฟต์แวร์',
  },
  {
    name: 'Hardware & Gadgets',
    slug: 'hardware-gadgets',
    description: 'อุปกรณ์และเทคโนโลยีใหม่',
  },
  {
    name: 'Startup & Business',
    slug: 'startup-business',
    description: 'ข่าวสตาร์ทอัพและธุรกิจเทค',
  },
  {
    name: 'Security & Privacy',
    slug: 'security-privacy',
    description: 'ความปลอดภัยและความเป็นส่วนตัว',
  },
] as const;

const tags = [
  { name: 'ChatGPT', slug: 'chatgpt' },
  { name: 'React', slug: 'react' },
  { name: 'TypeScript', slug: 'typescript' },
  { name: 'Startup', slug: 'startup' },
  { name: 'Cloud', slug: 'cloud' },
  { name: 'Apple', slug: 'apple' },
  { name: 'Google', slug: 'google' },
  { name: 'Open Source', slug: 'open-source' },
] as const;

// Mock articles data
const mockArticles = [
  {
    title: 'GPT-5 มาแล้ว! OpenAI เปิดตัว AI ที่ฉลาดกว่ามนุษย์',
    slug: 'gpt-5-released-openai-launches-smarter-ai',
    excerpt: 'OpenAI เปิดตัว GPT-5 ที่มีความสามารถเหนือกว่ารุ่นก่อน สามารถใช้เหตุผลและแก้ปัญหาซับซ้อนได้ดีกว่ามนุษย์ในหลายๆ ด้าน',
    content: `
# GPT-5 มาแล้ว! OpenAI เปิดตัว AI ที่ฉลาดกว่ามนุษย์

OpenAI ได้เปิดตัว GPT-5 อย่างเป็นทางการ โมเดล AI ล่าสุดที่มีความสามารถเหนือกว่า GPT-4 อย่างมีนัยสำคัญ

## คุณสมบัติเด่นของ GPT-5

1. **การใช้เหตุผลขั้นสูง** - สามารถวิเคราะห์และแก้ปัญหาซับซ้อนได้ดีกว่ามนุษย์
2. **ความจำระยะยาว** - จดจำบริบทได้นานขึ้นถึง 1 ล้าน tokens
3. **การเรียนรู้แบบ Real-time** - อัปเดตความรู้ได้ทันทีโดยไม่ต้อง retrain

## ผลกระทบต่ออุตสาหกรรม

การมาของ GPT-5 จะเปลี่ยนแปลงวิธีการทำงานในหลายอุตสาหกรรม ตั้งแต่การเขียนโค้ด การวิจัย ไปจนถึงการสร้างสรรค์เนื้อหา

ผู้เชี่ยวชาญคาดการณ์ว่า AI จะกลายเป็นเครื่องมือสำคัญในทุกๆ ด้านของชีวิตประจำวัน
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800',
    categorySlug: 'ai-machine-learning',
    tagSlugs: ['chatgpt', 'google'],
    published: true,
    publishedAt: new Date('2024-01-15'),
  },
  {
    title: 'React 19 มาพร้อม Server Components และ Optimistic Updates',
    slug: 'react-19-server-components-optimistic-updates',
    excerpt: 'ทีม React เปิดตัว React 19 พร้อมฟีเจอร์ใหม่ๆ ที่นักพัฒนารอคอย รวมถึง Server Components และ Optimistic Updates',
    content: `
# React 19 มาพร้อม Server Components และ Optimistic Updates

React 19 ได้รับการเปิดตัวอย่างเป็นทางการพร้อมฟีเจอร์ใหม่ๆ มากมาย

## Server Components

Server Components เป็นฟีเจอร์ที่ทำให้คอมโพเนนต์สามารถ render บน server ได้โดยตรง ช่วยลด bundle size และเพิ่มประสิทธิภาพ

## Optimistic Updates

ฟีเจอร์ใหม่ที่ช่วยให้ UI อัปเดตทันทีโดยไม่ต้องรอ server response ทำให้ผู้ใช้รู้สึกว่าแอปตอบสนองรวดเร็วขึ้น

## การใช้งาน

\`\`\`jsx
// Server Component
async function UserProfile({ userId }) {
  const user = await db.user.find(userId);
  return <div>{user.name}</div>;
}

// Optimistic Update
function LikeButton({ postId }) {
  return (
    <button onClick={() => likePost(postId)}>
      Like
    </button>
  );
}
\`\`\`

React 19 จะเปลี่ยนวิธีการเขียน React apps อย่างสิ้นเชิง!
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1633356122544-f6031f90521b?w=800',
    categorySlug: 'software-development',
    tagSlugs: ['react', 'typescript'],
    published: true,
    publishedAt: new Date('2024-02-01'),
  },
  {
    title: 'iPhone 16 Pro Max รีวิว: กล้องเปลี่ยนเกมด้วย AI Photography',
    slug: 'iphone-16-pro-max-review-ai-photography',
    excerpt: 'iPhone 16 Pro Max มาพร้อมกล้อง 48MP และ AI Photography ที่ช่วยถ่ายภาพได้สวยงามแบบอัตโนมัติ',
    content: `
# iPhone 16 Pro Max รีวิว: กล้องเปลี่ยนเกมด้วย AI Photography

Apple เปิดตัว iPhone 16 Pro Max พร้อมฟีเจอร์ใหม่ๆ มากมาย

## กล้อง AI Photography

กล้อง 48MP หลักพร้อม AI ที่ช่วย:
- ปรับแสงและสีอัตโนมัติ
- ลบวัตถุที่ไม่ต้องการออกจากภาพ
- ถ่ายภาพ Night Mode ได้ชัดเจนขึ้น 3 เท่า

## สเปคเครื่อง

- Chip: A18 Pro
- RAM: 12GB
- Storage: 256GB - 1TB
- จอ: 6.9" Super Retina XDR

## ราคา

เริ่มต้นที่ 47,900 บาท สำหรับรุ่น 256GB
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b2104ab0?w=800',
    categorySlug: 'hardware-gadgets',
    tagSlugs: ['apple'],
    published: true,
    publishedAt: new Date('2024-03-10'),
  },
  {
    title: 'Thai Startup ระดมทุน 100 ล้านดอลลาร์ ขยายธุรกิจไปต่างประเทศ',
    slug: 'thai-startup-raises-100-million-expansion',
    excerpt: 'สตาร์ทอัพไทย "TechFlow" ระดมทุน Series B สำเร็จ 100 ล้านดอลลาร์ เตรียมขยายธุรกิจไปสิงคโปร์และอินโดนีเซีย',
    content: `
# Thai Startup ระดมทุน 100 ล้านดอลลาร์ ขยายธุรกิจไปต่างประเทศ

TechFlow สตาร์ทอัพไทยที่ให้บริการ SaaS สำหรับ SME ประกาศระดมทุน Series B สำเร็จ

## รายละเอียดการระดมทุน

- วงเงิน: 100 ล้านดอลลาร์สหรัฐ
- Lead Investor: Sequoia Capital
- Valuation: 500 ล้านดอลลาร์

## แผนขยายตัว

TechFlow วางแผนขยายธุรกิจไป:
1. สิงคโปร์ - Q2 2024
2. อินโดนีเซีย - Q3 2024
3. เวียดนาม - Q4 2024

## ผู้ร่วมทุน

"เราเชื่อในศักยภาพของตลาด Southeast Asia" CEO ของ TechFlow กล่าว
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1559136555-9303baea7ebd?w=800',
    categorySlug: 'startup-business',
    tagSlugs: ['startup', 'cloud'],
    published: true,
    publishedAt: new Date('2024-02-20'),
  },
  {
    title: 'Zero-Day Vulnerability ใน Chrome: Google เร่งแก้ไขด่วน',
    slug: 'chrome-zero-day-vulnerability-google-fix',
    excerpt: 'Google เร่งออก patch แก้ไขช่องโหว่ Zero-Day ใน Chrome ที่ถูกใช้โจมตีจริงแล้ว แนะนำให้อัปเดตทันที',
    content: `
# Zero-Day Vulnerability ใน Chrome: Google เร่งแก้ไขด่วน

Google ออก security update ฉุกเฉินสำหรับ Chrome หลังพบช่องโหว่ที่ถูกใช้โจมตีจริง

## รายละเอียดช่องโหว่

- CVE ID: CVE-2024-1234
- ระดับความรุนแรง: Critical
- ประเภท: Type Confusion in V8 Engine

## ผู้ได้รับผลกระทบ

Chrome เวอร์ชันก่อน 122.0.2365.80 ทุกระบบปฏิบัติการ

## วิธีอัปเดต

1. เปิด Chrome
2. ไปที่ Settings > About Chrome
3. รอให้อัปเดตอัตโนมัติ
4. Restart Chrome

## คำแนะนำ

แนะนำให้อัปเดตทันทีเพื่อป้องกันการถูกโจมตี
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1563986418-09be423ef849?w=800',
    categorySlug: 'security-privacy',
    tagSlugs: ['google', 'open-source'],
    published: true,
    publishedAt: new Date('2024-03-01'),
  },
  {
    title: 'TypeScript 5.4 เปิดตัว: ฟีเจอร์ใหม่สำหรับ Better Type Safety',
    slug: 'typescript-5-4-released-better-type-safety',
    excerpt: 'TypeScript 5.4 มาพร้อมฟีเจอร์ใหม่ๆ ที่ช่วยให้ type safety ดีขึ้น รวมถึง NoInfer type และ improved generics',
    content: `
# TypeScript 5.4 เปิดตัว: ฟีเจอร์ใหม่สำหรับ Better Type Safety

Microsoft เปิดตัว TypeScript 5.4 พร้อมฟีเจอร์ใหม่ๆ มากมาย

## ฟีเจอร์ใหม่ๆ

### NoInfer Utility Type

\`\`\`typescript
function createSet<T>(values: NoInfer<T>[]): Set<T> {
  return new Set(values);
}
\`\`\`

### Improved Generic Inference

TypeScript 5.4 มีการปรับปรุง generic inference ให้แม่นยำขึ้น

### Last Element of Tuples

\`\`\`typescript
type Last<T extends unknown[]> = T extends [...unknown[], infer L] ? L : never;
\`\`\`

## การติดตั้ง

\`\`\`bash
npm install -D typescript@5.4
\`\`\`

TypeScript 5.4 จะช่วยให้โค้ดมีความปลอดภัยมากขึ้น!
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1516116216623-08e3c3c5c3b6?w=800',
    categorySlug: 'software-development',
    tagSlugs: ['typescript', 'open-source'],
    published: true,
    publishedAt: new Date('2024-03-15'),
  },
  {
    title: 'GitHub Copilot X: AI Assistant ที่เข้าใจ Codebase ของคุณ',
    slug: 'github-copilot-x-understands-your-codebase',
    excerpt: 'GitHub เปิดตัว Copilot X ที่สามารถเข้าใจ codebase ทั้งหมด ช่วยเขียนโค้ด แก้บั๊ก และอธิบายโค้ดได้อย่างแม่นยำ',
    content: `
# GitHub Copilot X: AI Assistant ที่เข้าใจ Codebase ของคุณ

GitHub เปิดตัว Copilot X รุ่นใหม่ที่ฉลาดกว่าเดิม

## ความสามารถใหม่ๆ

### เข้าใจ Codebase ทั้งหมด

Copilot X สามารถ:
- อ่านและเข้าใจไฟล์ทั้งหมดใน repo
- อ้างอิงโค้ดจากไฟล์อื่นได้
- แนะนำการแก้ไขที่สอดคล้องกับสไตล์โค้ดเดิม

### Chat Interface

พูดคุยกับ AI ได้โดยตรงใน VS Code:
- ถามเกี่ยวกับโค้ด
- ขอให้แก้บั๊ก
- ขอให้เขียน tests

### Pull Request Reviews

Copilot X สามารถรีวิว PR และให้คำแนะนำได้อัตโนมัติ

## ราคา

- Individual: $10/เดือน
- Business: $19/เดือน
- Enterprise: $39/เดือน
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1618401471353-b158afe4ce6c?w=800',
    categorySlug: 'software-development',
    tagSlugs: ['chatgpt', 'open-source'],
    published: true,
    publishedAt: new Date('2024-01-20'),
  },
  {
    title: 'AWS Summit Bangkok 2024: สรุปไฮไลท์ที่ต้องรู้',
    slug: 'aws-summit-bangkok-2024-highlights',
    excerpt: 'สรุปไฮไลท์จาก AWS Summit Bangkok 2024 รวมถึงการประกาศใหม่ๆ เกี่ยวกับ AWS services และโครงการในไทย',
    content: `
# AWS Summit Bangkok 2024: สรุปไฮไลท์ที่ต้องรู้

AWS Summit Bangkok 2024 จัดขึ้นเมื่อเร็วๆ นี้ พร้อมประกาศใหม่ๆ มากมาย

## ประกาศสำคัญ

### AWS Thailand Region ในปี 2025

AWS ประกาศจะเปิด AWS Region ในไทยภายในปี 2025 ทำให้:
- Latency ลดลง
- Data residency compliance
- รองรับการเติบโตของตลาดไทย

### New Services

- Amazon Bedrock ให้บริการในไทย
- AWS Lambda SnapStart สำหรับ Java
- Amazon Q ผู้ช่วย AI

## สถิติ

- ผู้เข้าร่วม: 8,000+ คน
- Sessions: 100+ sessions
- Partners: 50+ partners

## การเงิน

AWS ลงทุนในไทยมากกว่า 5 พันล้านบาทในช่วง 5 ปีที่ผ่านมา
    `.trim(),
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800',
    categorySlug: 'startup-business',
    tagSlugs: ['cloud', 'startup'],
    published: true,
    publishedAt: new Date('2024-02-28'),
  },
  {
    title: 'Draft: การใช้ AI สร้างเว็บไซต์อัตโนมัติ',
    slug: 'draft-ai-website-generator',
    excerpt: 'บทความเกี่ยวกับการใช้ AI สร้างเว็บไซต์อัตโนมัติ (ยังไม่เผยแพร่)',
    content: `
# การใช้ AI สร้างเว็บไซต์อัตโนมัติ

บทความนี้อยู่ระหว่างการเขียน...

## เนื้อหาที่วางแผนไว้

1. แนะนำ AI Website Generator
2. เปรียบเทียบเครื่องมือต่างๆ
3. Case Studies
4. ข้อดีและข้อเสีย
5. แนวทางปฏิบัติ
    `.trim(),
    imageUrl: null,
    categorySlug: 'software-development',
    tagSlugs: ['chatgpt', 'react'],
    published: false,
    publishedAt: null,
  },
  {
    title: 'Draft: คู่มือการรักษาความปลอดภัยสำหรับ Developer',
    slug: 'draft-security-guide-developers',
    excerpt: 'คู่มือครบถ้วนเกี่ยวกับการรักษาความปลอดภัยสำหรับนักพัฒนา (ยังไม่เผยแพร่)',
    content: `
# คู่มือการรักษาความปลอดภัยสำหรับ Developer

บทความนี้อยู่ระหว่างการเขียน...

## เนื้อหาที่วางแผนไว้

1. OWASP Top 10
2. Secure Coding Practices
3. Authentication & Authorization
4. Data Encryption
5. Security Testing
    `.trim(),
    imageUrl: null,
    categorySlug: 'security-privacy',
    tagSlugs: ['open-source'],
    published: false,
    publishedAt: null,
  },
] as const;

async function main(): Promise<void> {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? DEFAULT_ADMIN_EMAIL;
  const adminName = process.env.SEED_ADMIN_NAME ?? DEFAULT_ADMIN_NAME;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? DEFAULT_ADMIN_PASSWORD;

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      password: hashedPassword,
    },
    create: {
      email: adminEmail,
      name: adminName,
      password: hashedPassword,
    },
  });

  await Promise.all(
    categories.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {
          name: category.name,
          description: category.description,
        },
        create: category,
      }),
    ),
  );

  await Promise.all(
    tags.map((tag) =>
      prisma.tag.upsert({
        where: { slug: tag.slug },
        update: {
          name: tag.name,
        },
        create: tag,
      }),
    ),
  );

  // Get all categories and tags for reference
  const allCategories = await prisma.category.findMany();
  const allTags = await prisma.tag.findMany();

  const categoryMap = new Map(allCategories.map((c) => [c.slug, c.id]));
  const tagMap = new Map(allTags.map((t) => [t.slug, t.id]));

  // Seed articles
  let articlesCreated = 0;
  let articleTagsCreated = 0;

  for (const article of mockArticles) {
    const categoryId = categoryMap.get(article.categorySlug);
    if (!categoryId) {
      console.warn(`Category not found: ${article.categorySlug}`);
      continue;
    }

    const existingArticle = await prisma.article.findUnique({
      where: { slug: article.slug },
    });

    if (existingArticle) {
      // Update existing article
      await prisma.article.update({
        where: { id: existingArticle.id },
        data: {
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
          imageUrl: article.imageUrl,
          published: article.published,
          publishedAt: article.publishedAt,
          categoryId,
          authorId: admin.id,
        },
      });

      // Delete existing tags and recreate
      await prisma.articleTag.deleteMany({
        where: { articleId: existingArticle.id },
      });

      for (const tagSlug of article.tagSlugs) {
        const tagId = tagMap.get(tagSlug);
        if (tagId) {
          await prisma.articleTag.create({
            data: {
              articleId: existingArticle.id,
              tagId,
            },
          });
          articleTagsCreated++;
        }
      }
    } else {
      // Create new article
      const newArticle = await prisma.article.create({
        data: {
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          imageUrl: article.imageUrl,
          published: article.published,
          publishedAt: article.publishedAt,
          categoryId,
          authorId: admin.id,
        },
      });
      articlesCreated++;

      // Create article tags
      for (const tagSlug of article.tagSlugs) {
        const tagId = tagMap.get(tagSlug);
        if (tagId) {
          await prisma.articleTag.create({
            data: {
              articleId: newArticle.id,
              tagId,
            },
          });
          articleTagsCreated++;
        }
      }
    }
  }

  console.log('Seed completed successfully');
  console.log(`Admin: ${admin.email}`);
  console.log(`Categories seeded: ${categories.length}`);
  console.log(`Tags seeded: ${tags.length}`);
  console.log(`Articles created: ${articlesCreated}`);
  console.log(`Article tags created: ${articleTagsCreated}`);
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
