import { Router, type RequestHandler, type Response, type NextFunction } from 'express';
import {
  createInstructorHandler,
  deleteInstructorHandler,
  listInstructorsHandler,
  updateInstructorHandler,
} from '../controllers/instructorController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createInstructorSchema, instructorIdSchema, updateInstructorSchema } from '../validators/instructor.js';

// Router สำหรับจัดการ Instructor (Admin)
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

export const instructorsRouter: Router = Router();

instructorsRouter.use(asyncHandler(requireAdmin));

instructorsRouter.get('/', asyncHandler(listInstructorsHandler));
instructorsRouter.post('/', validate(createInstructorSchema), asyncHandler(createInstructorHandler));
instructorsRouter.put(
  '/:id',
  validate(instructorIdSchema, 'params'),
  validate(updateInstructorSchema),
  asyncHandler(updateInstructorHandler),
);
instructorsRouter.delete('/:id', validate(instructorIdSchema, 'params'), asyncHandler(deleteInstructorHandler));

export default instructorsRouter;
