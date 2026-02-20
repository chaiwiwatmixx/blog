import { Router, type RequestHandler, type Response, type NextFunction } from 'express';
import {
  listPublicCoursesHandler,
  getPublicCourseHandler,
  relatedCoursesHandler,
  featuredArticlesHandler,
  getPublicArticleHandler,
  incrementArticleViewHandler,
  latestArticlesHandler,
  listPublicArticlesHandler,
  popularArticlesHandler,
  relatedArticlesHandler,
  searchArticlesHandler,
  listPublicCategoriesHandler,
  listArticlesByCategoryHandler,
  listPublicTagsHandler,
  listArticlesByTagHandler,
} from '../controllers/publicController.js';
import { validate } from '../middlewares/validate.js';
import {
  featuredQuerySchema,
  latestQuerySchema,
  popularQuerySchema,
  publicListArticlesSchema,
  relatedQuerySchema,
  searchQuerySchema,
  slugParamsSchema,
  categoryArticlesQuerySchema,
  tagArticlesQuerySchema,
  publicListCoursesSchema,
  relatedCourseQuerySchema,
} from '../validators/public.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AsyncHandler = (req: any, res: Response, next: NextFunction) => void | Promise<void | Response>;

const asyncHandler = (handler: AsyncHandler): RequestHandler => {
  return (req, res, next) => {
    try {
      const result = handler(req, res, next);
      if (result instanceof Promise) {
        result.catch(next);
      }
    } catch (err) {
      next(err);
    }
  };
};

/**
 * Middleware สำหรับเพิ่ม Cache-Control headers
 * - GET requests: cache 60 วินาที (public, s-maxage=60)
 * - ใช้ stale-while-revalidate เพื่อให้ serve stale content ได้ขณะ revalidate
 */
const cacheControlMiddleware: RequestHandler = (_req, res, next) => {
  // Cache สำหรับ 60 วินาที พร้อม stale-while-revalidate
  // s-maxage สำหรับ CDN/Proxy cache
  // max-age สำหรับ browser cache
  res.setHeader('Cache-Control', 'public, s-maxage=60, max-age=60, stale-while-revalidate=30');
  next();
};

export const publicRouter: Router = Router();

// Apply cache control middleware ให้ทุก public routes
publicRouter.use(cacheControlMiddleware);

publicRouter.get('/articles', validate(publicListArticlesSchema, 'query'), asyncHandler(listPublicArticlesHandler));
publicRouter.get('/articles/:slug', validate(slugParamsSchema, 'params'), asyncHandler(getPublicArticleHandler));
publicRouter.post(
  '/articles/:slug/view',
  validate(slugParamsSchema, 'params'),
  asyncHandler(incrementArticleViewHandler),
);
publicRouter.get(
  '/articles/:slug/related',
  validate(slugParamsSchema, 'params'),
  validate(relatedQuerySchema, 'query'),
  asyncHandler(relatedArticlesHandler),
);

publicRouter.get('/home/featured', validate(featuredQuerySchema, 'query'), asyncHandler(featuredArticlesHandler));
publicRouter.get('/home/latest', validate(latestQuerySchema, 'query'), asyncHandler(latestArticlesHandler));
publicRouter.get('/home/popular', validate(popularQuerySchema, 'query'), asyncHandler(popularArticlesHandler));

publicRouter.get('/search', validate(searchQuerySchema, 'query'), asyncHandler(searchArticlesHandler));

publicRouter.get('/categories', asyncHandler(listPublicCategoriesHandler));
publicRouter.get(
  '/categories/:slug/articles',
  validate(slugParamsSchema, 'params'),
  validate(categoryArticlesQuerySchema, 'query'),
  asyncHandler(listArticlesByCategoryHandler),
);

publicRouter.get('/tags', asyncHandler(listPublicTagsHandler));
publicRouter.get(
  '/tags/:slug/articles',
  validate(slugParamsSchema, 'params'),
  validate(tagArticlesQuerySchema, 'query'),
  asyncHandler(listArticlesByTagHandler),
);

// Public courses
publicRouter.get('/courses', validate(publicListCoursesSchema, 'query'), asyncHandler(listPublicCoursesHandler));
publicRouter.get('/courses/:slug', validate(slugParamsSchema, 'params'), asyncHandler(getPublicCourseHandler));
publicRouter.get(
  '/courses/:slug/related',
  validate(slugParamsSchema, 'params'),
  validate(relatedCourseQuerySchema, 'query'),
  asyncHandler(relatedCoursesHandler),
);
