import { Router, type RequestHandler, type Response, type NextFunction } from 'express';
import { createTagHandler, deleteTagHandler, listTagsHandler, updateTagHandler } from '../controllers/tagController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createTagSchema, tagIdSchema, updateTagSchema } from '../validators/tag.js';

// Router สำหรับจัดการแท็กบทความฝั่งผู้ดูแลระบบ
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

export const tagsRouter: Router = Router();

tagsRouter.use(asyncHandler(requireAdmin));

tagsRouter.get('/', asyncHandler(listTagsHandler));
tagsRouter.post('/', validate(createTagSchema), asyncHandler(createTagHandler));
tagsRouter.put('/:id', validate(tagIdSchema, 'params'), validate(updateTagSchema), asyncHandler(updateTagHandler));
tagsRouter.delete('/:id', validate(tagIdSchema, 'params'), asyncHandler(deleteTagHandler));

export default tagsRouter;
