import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import { createTagSchema, tagIdSchema, updateTagSchema } from '../validators/tag.js';
import { create, findAll, remove, update } from '../services/tagService.js';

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

    sendSuccess(res, { id: result.tag.id });
  } catch (error) {
    next(error);
  }
};
