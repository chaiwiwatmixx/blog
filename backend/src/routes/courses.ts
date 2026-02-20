import { Router, type NextFunction, type RequestHandler, type Response } from 'express';
import {
  createCourseHandler,
  createLessonHandler,
  createSectionHandler,
  deleteCourseHandler,
  deleteLessonHandler,
  deleteSectionHandler,
  getCourseHandler,
  listCoursesHandler,
  listSectionsHandler,
  publishCourseHandler,
  reorderLessonsHandler,
  reorderSectionsHandler,
  unpublishCourseHandler,
  updateCourseHandler,
  updateLessonHandler,
  updateSectionHandler,
} from '../controllers/courseController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  courseIdSchema,
  createCourseSchema,
  createLessonSchema,
  createSectionSchema,
  lessonIdSchema,
  reorderLessonsSchema,
  reorderSectionsSchema,
  sectionIdSchema,
  updateCourseSchema,
  updateLessonSchema,
  updateSectionSchema,
} from '../validators/course.js';

// Router สำหรับจัดการ Course + Section + Lesson (ฝั่ง Admin)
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

export const coursesRouter: Router = Router();

// ทุก endpoint ต้องเป็น Admin
coursesRouter.use(asyncHandler(requireAdmin));

// Course CRUD + publish/unpublish
coursesRouter.get('/', asyncHandler(listCoursesHandler));
coursesRouter.post('/', validate(createCourseSchema), asyncHandler(createCourseHandler));
coursesRouter.get('/:id', validate(courseIdSchema, 'params'), asyncHandler(getCourseHandler));
coursesRouter.put(
  '/:id',
  validate(courseIdSchema, 'params'),
  validate(updateCourseSchema),
  asyncHandler(updateCourseHandler),
);
coursesRouter.delete('/:id', validate(courseIdSchema, 'params'), asyncHandler(deleteCourseHandler));
coursesRouter.post('/:id/publish', validate(courseIdSchema, 'params'), asyncHandler(publishCourseHandler));
coursesRouter.post('/:id/unpublish', validate(courseIdSchema, 'params'), asyncHandler(unpublishCourseHandler));

// Section CRUD
coursesRouter.get('/:id/sections', validate(courseIdSchema, 'params'), asyncHandler(listSectionsHandler));
coursesRouter.post(
  '/:id/sections',
  validate(courseIdSchema, 'params'),
  validate(createSectionSchema),
  asyncHandler(createSectionHandler),
);
coursesRouter.put(
  '/:id/sections/:sid',
  validate(courseIdSchema, 'params'),
  validate(sectionIdSchema, 'params'),
  validate(updateSectionSchema),
  asyncHandler(updateSectionHandler),
);
coursesRouter.delete(
  '/:id/sections/:sid',
  validate(courseIdSchema, 'params'),
  validate(sectionIdSchema, 'params'),
  asyncHandler(deleteSectionHandler),
);

// Section reorder
coursesRouter.post(
  '/:id/sections/reorder',
  validate(courseIdSchema, 'params'),
  validate(reorderSectionsSchema),
  asyncHandler(reorderSectionsHandler),
);

// Lesson CRUD
coursesRouter.post(
  '/:id/sections/:sid/lessons',
  validate(courseIdSchema, 'params'),
  validate(sectionIdSchema, 'params'),
  validate(createLessonSchema),
  asyncHandler(createLessonHandler),
);
coursesRouter.put(
  '/:id/sections/:sid/lessons/:lid',
  validate(courseIdSchema, 'params'),
  validate(sectionIdSchema, 'params'),
  validate(lessonIdSchema, 'params'),
  validate(updateLessonSchema),
  asyncHandler(updateLessonHandler),
);
coursesRouter.delete(
  '/:id/sections/:sid/lessons/:lid',
  validate(courseIdSchema, 'params'),
  validate(sectionIdSchema, 'params'),
  validate(lessonIdSchema, 'params'),
  asyncHandler(deleteLessonHandler),
);

// Lesson reorder
coursesRouter.post(
  '/:id/sections/:sid/lessons/reorder',
  validate(courseIdSchema, 'params'),
  validate(sectionIdSchema, 'params'),
  validate(reorderLessonsSchema),
  asyncHandler(reorderLessonsHandler),
);

export default coursesRouter;
