import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { baseInclude, toPublicArticle, type PublicArticle } from './publicService.js';

export type SearchResult = PublicArticle & { relevance: number };

// คำนวณคะแนนความเกี่ยวข้องแบบง่าย (title > excerpt > content)
const computeRelevance = (record: { title: string; excerpt: string; content: string }, term: string): number => {
  const q = term.toLowerCase();
  const titleHit = record.title.toLowerCase().includes(q) ? 3 : 0;
  const excerptHit = record.excerpt.toLowerCase().includes(q) ? 2 : 0;
  const contentHit = record.content.toLowerCase().includes(q) ? 1 : 0;
  return titleHit + excerptHit + contentHit;
};

// ค้นหาบทความ published และจัดลำดับตาม relevance + วันที่เผยแพร่
export const searchArticles = async (
  query: string,
  page: number,
  limit: number,
): Promise<{ items: SearchResult[]; total: number }> => {
  const where: Prisma.ArticleWhereInput = {
    published: true,
    OR: [
      { title: { contains: query, mode: 'insensitive' } },
      { excerpt: { contains: query, mode: 'insensitive' } },
      { content: { contains: query, mode: 'insensitive' } },
    ],
  };

  const records = await prisma.article.findMany({
    where,
    include: baseInclude,
    orderBy: [{ publishedAt: 'desc' }],
  });

  const withScore: SearchResult[] = records
    .map(record => {
      const relevance = computeRelevance(record, query);
      return { ...toPublicArticle(record), relevance };
    })
    .filter(item => item.relevance > 0)
    .sort((a, b) => {
      if (b.relevance !== a.relevance) return b.relevance - a.relevance;
      const aDate = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const bDate = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return bDate - aDate;
    });

  const total = withScore.length;
  const start = (page - 1) * limit;
  const items = withScore.slice(start, start + limit);

  return { items, total };
};
