import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import { createTagSchema, tagIdSchema, updateTagSchema } from '../validators/tag.js';
import { create, findAll, remove, update } from '../services/tagService.js';
import { logAdminAction } from '../utils/logger.js';
import type { AuthenticatedRequest } from '../middlewares/auth.js';

// Controller สำหรับจัดการแท็กบทความ (Admin)
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export const listTagsHandler: AsyncHandler = async (_req, res, next) => {
  try {
    const tags = await findAll();
    sendSuccess(res, tags);
  } catch (error) {
    next(error);
  }
};

export const createTagHandler: AsyncHandler = async (req, res, next) => {
  try {
    const payload = createTagSchema.parse(req.body);
    const tag = await create(payload);
    
    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('CREATE_TAG', adminId, {
        tagId: tag.id,
        name: tag.name,
        slug: tag.slug,
      });
    }
    
    sendSuccess(res, tag, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateTagHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = tagIdSchema.parse(req.params);
    const payload = updateTagSchema.parse(req.body);
    const tag = await update(id, payload);

    if (!tag) {
      sendError(res, 'TAG_NOT_FOUND', 'ไม่พบแท็ก', 404);
      return;
    }

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UPDATE_TAG', adminId, {
        tagId: id,
        name: tag.name,
      });
    }

    sendSuccess(res, tag);
  } catch (error) {
    next(error);
  }
};

export const deleteTagHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = tagIdSchema.parse(req.params);
    const result = await remove(id);

    if (result.status === 'notFound') {
      sendError(res, 'TAG_NOT_FOUND', 'ไม่พบแท็ก', 404);
      return;
    }

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('DELETE_TAG', adminId, {
        tagId: id,
        name: result.tag.name,
      });
    }

    sendSuccess(res, { id: result.tag.id });
  } catch (error) {
    next(error);
  }
};
