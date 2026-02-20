import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import {
  courseIdSchema,
  createCourseSchema,
  listCoursesQuerySchema,
  updateCourseSchema,
} from '../validators/course.js';
import { create, findById, list, publish, remove, unpublish, update } from '../services/courseService.js';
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
