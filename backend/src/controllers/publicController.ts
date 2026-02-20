import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import {
  featuredQuerySchema,
  latestQuerySchema,
  popularQuerySchema,
  categoryArticlesQuerySchema,
  tagArticlesQuerySchema,
  publicListArticlesSchema,
  relatedQuerySchema,
  searchQuerySchema,
  slugParamsSchema,
  publicListCoursesSchema,
  relatedCourseQuerySchema,
} from '../validators/public.js';
import {
  getArticlesByCategorySlug,
  getArticlesByTagSlug,
  getArticleBySlug,
  getFeaturedArticles,
  getLatestArticles,
  getPopularArticles,
  getPublishedArticles,
  getRelatedArticles,
  incrementViews,
} from '../services/publicService.js';
import { getCourseBySlug, getPublishedCourses, getRelatedCourses } from '../services/publicService.js';
import { searchArticles } from '../services/searchService.js';
import { findAll as findAllCategories } from '../services/categoryService.js';
import { findAll as findAllTags } from '../services/tagService.js';

// Controller สำหรับ Public API (บทความ + การค้นหา)
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

// GET /public/courses
export const listPublicCoursesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const query = publicListCoursesSchema.parse(req.query);
    const { items, total } = await getPublishedCourses(query);
    sendSuccess(res, items, { page: query.page, limit: query.limit, total });
  } catch (error) {
    next(error);
  }
};

// GET /public/courses/:slug
export const getPublicCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const course = await getCourseBySlug(slug);
    if (!course) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
};

// GET /public/courses/:slug/related
export const relatedCoursesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const { limit } = relatedCourseQuerySchema.parse(req.query);

    const exists = await getCourseBySlug(slug);
    if (!exists) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    const courses = await getRelatedCourses(slug, limit);
    sendSuccess(res, courses);
  } catch (error) {
    next(error);
  }
};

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

// GET /public/categories
export const listPublicCategoriesHandler: AsyncHandler = async (_req, res, next) => {
  try {
    const categories = await findAllCategories();
    sendSuccess(res, categories);
  } catch (error) {
    next(error);
  }
};

// GET /public/categories/:slug/articles
export const listArticlesByCategoryHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const { page, limit } = categoryArticlesQuerySchema.parse(req.query);
    const result = await getArticlesByCategorySlug(slug, page, limit);

    if (!result) {
      sendError(res, 'CATEGORY_NOT_FOUND', 'ไม่พบหมวดหมู่', 404);
      return;
    }

    sendSuccess(res, { category: result.category, articles: result.items }, {
      page,
      limit,
      total: result.total,
    });
  } catch (error) {
    next(error);
  }
};

// GET /public/tags
export const listPublicTagsHandler: AsyncHandler = async (_req, res, next) => {
  try {
    const tags = await findAllTags();
    sendSuccess(res, tags);
  } catch (error) {
    next(error);
  }
};

// GET /public/tags/:slug/articles
export const listArticlesByTagHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { slug } = slugParamsSchema.parse(req.params);
    const { page, limit } = tagArticlesQuerySchema.parse(req.query);
    const result = await getArticlesByTagSlug(slug, page, limit);

    if (!result) {
      sendError(res, 'TAG_NOT_FOUND', 'ไม่พบแท็ก', 404);
      return;
    }

    sendSuccess(res, { tag: result.tag, articles: result.items }, {
      page,
      limit,
      total: result.total,
    });
  } catch (error) {
    next(error);
  }
};
