import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import {
  courseIdSchema,
  createCourseSchema,
  createLessonSchema,
  createSectionSchema,
  lessonIdSchema,
  listCoursesQuerySchema,
  reorderLessonsSchema,
  reorderSectionsSchema,
  sectionIdSchema,
  updateCourseSchema,
  updateLessonSchema,
  updateSectionSchema,
} from '../validators/course.js';
import {
  create,
  createLesson,
  createSection,
  deleteLesson,
  deleteSection,
  findById,
  list,
  listSections,
  publish,
  reorderLessons,
  reorderSections,
  remove,
  unpublish,
  update,
  updateLesson,
  updateSection,
} from '../services/courseService.js';
import { logAdminAction } from '../utils/logger.js';
import type { AuthenticatedRequest } from '../middlewares/auth.js';

// Controller สำหรับจัดการ Course (ฝั่ง Admin)

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export const listCoursesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const query = listCoursesQuerySchema.parse(req.query);
    const { items, total } = await list(query);
    sendSuccess(res, items, { page: query.page, limit: query.limit, total });
  } catch (error) {
    next(error);
  }
};

export const getCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const course = await findById(id);
    if (!course) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
};

// ===== Section Handlers =====

export const listSectionsHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const sections = await listSections(id);
    if (!sections) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, sections);
  } catch (error) {
    next(error);
  }
};

export const createSectionHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const payload = createSectionSchema.parse(req.body);
    const section = await createSection(id, payload.title);

    if (!section) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, section, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateSectionHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const { sid } = sectionIdSchema.parse(req.params);
    const payload = updateSectionSchema.parse(req.body);
    const section = await updateSection(id, sid, payload.title);

    if (!section) {
      sendError(res, 'SECTION_NOT_FOUND', 'ไม่พบ Section ที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, section);
  } catch (error) {
    next(error);
  }
};

export const deleteSectionHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const { sid } = sectionIdSchema.parse(req.params);
    const result = await deleteSection(id, sid);

    if (!result) {
      sendError(res, 'SECTION_NOT_FOUND', 'ไม่พบ Section ที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

// ===== Lesson Handlers =====

export const createLessonHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const { sid } = sectionIdSchema.parse(req.params);
    const payload = createLessonSchema.parse(req.body);
    const section = await createLesson(id, sid, {
      title: payload.title,
      durationMinutes: payload.durationMinutes,
      description: payload.description ?? null,
    });

    if (!section) {
      sendError(res, 'SECTION_NOT_FOUND', 'ไม่พบ Section ที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, section, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateLessonHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const { sid } = sectionIdSchema.parse(req.params);
    const { lid } = lessonIdSchema.parse(req.params);
    const payload = updateLessonSchema.parse(req.body);
    const section = await updateLesson(id, sid, lid, {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.durationMinutes !== undefined ? { durationMinutes: payload.durationMinutes } : {}),
      ...(payload.description !== undefined ? { description: payload.description ?? null } : {}),
    });

    if (!section) {
      sendError(res, 'LESSON_NOT_FOUND', 'ไม่พบบทเรียนที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, section);
  } catch (error) {
    next(error);
  }
};

export const deleteLessonHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const { sid } = sectionIdSchema.parse(req.params);
    const { lid } = lessonIdSchema.parse(req.params);
    const result = await deleteLesson(id, sid, lid);

    if (!result) {
      sendError(res, 'LESSON_NOT_FOUND', 'ไม่พบบทเรียนที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

// ===== Reorder Handlers =====

export const reorderSectionsHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const payload = reorderSectionsSchema.parse(req.body);
    const sections = await reorderSections(id, payload.ids);

    if (!sections) {
      sendError(res, 'INVALID_SECTION_ORDER', 'ลำดับ Section ไม่ถูกต้องหรือคอร์สไม่พบ', 400);
      return;
    }

    sendSuccess(res, sections);
  } catch (error) {
    next(error);
  }
};

export const reorderLessonsHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const { sid } = sectionIdSchema.parse(req.params);
    const payload = reorderLessonsSchema.parse(req.body);
    const sections = await reorderLessons(id, sid, payload.ids);

    if (sections === null) {
      sendError(res, 'INVALID_LESSON_ORDER', 'ลำดับบทเรียนไม่ถูกต้องหรือ Section ไม่พบ', 400);
      return;
    }

    sendSuccess(res, sections);
  } catch (error) {
    next(error);
  }
};

export const createCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const payload = createCourseSchema.parse(req.body);
    const course = await create(payload);

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('CREATE_COURSE', adminId, {
        courseId: course.id,
        title: course.title,
        slug: course.slug,
      });
    }

    sendSuccess(res, course, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const payload = updateCourseSchema.parse(req.body);
    const course = await update(id, payload);

    if (!course) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UPDATE_COURSE', adminId, {
        courseId: id,
        title: course.title,
      });
    }

    sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
};

export const deleteCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const course = await remove(id);

    if (!course) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('DELETE_COURSE', adminId, {
        courseId: id,
        title: course.title,
      });
    }

    sendSuccess(res, { id: course.id });
  } catch (error) {
    next(error);
  }
};

export const publishCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const course = await publish(id);

    if (!course) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('PUBLISH_COURSE', adminId, {
        courseId: id,
        title: course.title,
      });
    }

    sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
};

export const unpublishCourseHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = courseIdSchema.parse(req.params);
    const course = await unpublish(id);

    if (!course) {
      sendError(res, 'COURSE_NOT_FOUND', 'ไม่พบคอร์สที่ต้องการ', 404);
      return;
    }

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UNPUBLISH_COURSE', adminId, {
        courseId: id,
        title: course.title,
      });
    }

    sendSuccess(res, course);
  } catch (error) {
    next(error);
  }
};
