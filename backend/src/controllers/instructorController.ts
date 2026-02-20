import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import { createInstructorSchema, instructorIdSchema, updateInstructorSchema } from '../validators/instructor.js';
import { create, findAll, findById, remove, update } from '../services/instructorService.js';
import type { AuthenticatedRequest } from '../middlewares/auth.js';
import { logAdminAction } from '../utils/logger.js';

// Controller สำหรับจัดการ Instructor (ฝั่ง Admin)

type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export const listInstructorsHandler: AsyncHandler = async (_req, res, next) => {
  try {
    const instructors = await findAll();
    sendSuccess(res, instructors);
  } catch (error) {
    next(error);
  }
};

export const createInstructorHandler: AsyncHandler = async (req, res, next) => {
  try {
    const payload = createInstructorSchema.parse(req.body);
    const instructor = await create(payload);

    // บันทึกการกระทำของแอดมิน
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('CREATE_INSTRUCTOR', adminId, {
        instructorId: instructor.id,
        name: instructor.name,
      });
    }

    sendSuccess(res, instructor, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateInstructorHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = instructorIdSchema.parse(req.params);
    const payload = updateInstructorSchema.parse(req.body);
    const instructor = await update(id, payload);

    if (!instructor) {
      sendError(res, 'INSTRUCTOR_NOT_FOUND', 'ไม่พบผู้สอน', 404);
      return;
    }

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UPDATE_INSTRUCTOR', adminId, {
        instructorId: id,
        name: instructor.name,
      });
    }

    sendSuccess(res, instructor);
  } catch (error) {
    next(error);
  }
};

export const deleteInstructorHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = instructorIdSchema.parse(req.params);
    const result = await remove(id);

    if (result.status === 'notFound') {
      sendError(res, 'INSTRUCTOR_NOT_FOUND', 'ไม่พบผู้สอน', 404);
      return;
    }

    if (result.status === 'hasCourses') {
      sendError(res, 'INSTRUCTOR_HAS_COURSES', 'ไม่สามารถลบผู้สอนที่ยังมีคอร์สอยู่', 400, {
        courses: result.instructor._count.courses,
      });
      return;
    }

    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('DELETE_INSTRUCTOR', adminId, {
        instructorId: id,
        name: result.instructor.name,
      });
    }

    sendSuccess(res, { id: result.instructor.id });
  } catch (error) {
    next(error);
  }
};
