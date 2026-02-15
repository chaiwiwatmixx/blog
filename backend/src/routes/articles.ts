import { Router, type RequestHandler, type Response, type NextFunction } from 'express';
import {
  createArticleHandler,
  deleteArticleHandler,
  getArticleHandler,
  listArticlesHandler,
  publishArticleHandler,
  unpublishArticleHandler,
  updateArticleHandler,
} from '../controllers/articleController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { articleIdSchema, createArticleSchema, listArticlesSchema, updateArticleSchema } from '../validators/article.js';

// Router สำหรับจัดการบทความฝั่งผู้ดูแลระบบ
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

export const articlesRouter: Router = Router();

articlesRouter.use(asyncHandler(requireAdmin));

articlesRouter.get('/', validate(listArticlesSchema, 'query'), asyncHandler(listArticlesHandler));
articlesRouter.post('/', validate(createArticleSchema), asyncHandler(createArticleHandler));
articlesRouter.get('/:id', validate(articleIdSchema, 'params'), asyncHandler(getArticleHandler));
articlesRouter.put(
  '/:id',
  validate(articleIdSchema, 'params'),
  validate(updateArticleSchema),
  asyncHandler(updateArticleHandler),
);
articlesRouter.delete('/:id', validate(articleIdSchema, 'params'), asyncHandler(deleteArticleHandler));
articlesRouter.post(
  '/:id/publish',
  validate(articleIdSchema, 'params'),
  asyncHandler(publishArticleHandler),
);
articlesRouter.post(
  '/:id/unpublish',
  validate(articleIdSchema, 'params'),
  asyncHandler(unpublishArticleHandler),
);

export default articlesRouter;
