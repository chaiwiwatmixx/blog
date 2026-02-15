import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import {
  featuredQuerySchema,
  latestQuerySchema,
  popularQuerySchema,
  publicListArticlesSchema,
  relatedQuerySchema,
  searchQuerySchema,
  slugParamsSchema,
} from '../validators/public.js';
import {
  getArticleBySlug,
  getFeaturedArticles,
  getLatestArticles,
  getPopularArticles,
  getPublishedArticles,
  getRelatedArticles,
  incrementViews,
} from '../services/publicService.js';
import { searchArticles } from '../services/searchService.js';

// Controller สำหรับ Public API (บทความ + การค้นหา)
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

// GET /public/articles
export const listPublicArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const query = publicListArticlesSchema.parse(req.query);
    const { items, total } = await getPublishedArticles(query);
    sendSuccess(res, items, { page: query.page, limit: query.limit, total });
  } catch (error) {
    next(error);
  }
};

// GET /public/articles/:slug
export const getPublicArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const article = await getArticleBySlug(slug);
    if (!article) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, article);
  } catch (error) {
    next(error);
  }
};

// POST /public/articles/:slug/view
export const incrementArticleViewHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const article = await incrementViews(slug);

    if (!article) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, { slug: article.slug, views: article.views });
  } catch (error) {
    next(error);
  }
};

// GET /public/articles/:slug/related
export const relatedArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const { limit } = relatedQuerySchema.parse(req.query);

    const exists = await getArticleBySlug(slug);
    if (!exists) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    const articles = await getRelatedArticles(slug, limit);
    sendSuccess(res, articles);
  } catch (error) {
    next(error);
  }
};

// GET /public/home/featured
export const featuredArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { limit } = featuredQuerySchema.parse(req.query);
    const articles = await getFeaturedArticles(limit);
    sendSuccess(res, articles, { limit });
  } catch (error) {
    next(error);
  }
};

// GET /public/home/latest
export const latestArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { limit } = latestQuerySchema.parse(req.query);
    const articles = await getLatestArticles(limit);
    sendSuccess(res, articles, { limit });
  } catch (error) {
    next(error);
  }
};

// GET /public/home/popular
export const popularArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { limit } = popularQuerySchema.parse(req.query);
    const articles = await getPopularArticles(limit);
    sendSuccess(res, articles, { limit });
  } catch (error) {
    next(error);
  }
};

// GET /public/search?q=
export const searchArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { q, page, limit } = searchQuerySchema.parse(req.query);
    const { items, total } = await searchArticles(q, page, limit);
    sendSuccess(res, items, { page, limit, total, query: q });
  } catch (error) {
    next(error);
  }
};
