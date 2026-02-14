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

  console.log('Seed completed successfully');
  console.log(`Admin: ${admin.email}`);
  console.log(`Categories seeded: ${categories.length}`);
  console.log(`Tags seeded: ${tags.length}`);
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
