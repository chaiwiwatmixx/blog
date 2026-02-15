import { Router, type RequestHandler, type Response, type NextFunction } from 'express';
import {
  createCategoryHandler,
  deleteCategoryHandler,
  listCategoriesHandler,
  updateCategoryHandler,
} from '../controllers/categoryController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { categoryIdSchema, createCategorySchema, updateCategorySchema } from '../validators/category.js';

// Router สำหรับจัดการหมวดหมู่บทความฝั่งผู้ดูแลระบบ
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

export const categoriesRouter: Router = Router();

categoriesRouter.use(asyncHandler(requireAdmin));

categoriesRouter.get('/', asyncHandler(listCategoriesHandler));
categoriesRouter.post('/', validate(createCategorySchema), asyncHandler(createCategoryHandler));
categoriesRouter.put(
  '/:id',
  validate(categoryIdSchema, 'params'),
  validate(updateCategorySchema),
  asyncHandler(updateCategoryHandler),
);
categoriesRouter.delete('/:id', validate(categoryIdSchema, 'params'), asyncHandler(deleteCategoryHandler));

export default categoriesRouter;
