import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import { categoryIdSchema, createCategorySchema, updateCategorySchema } from '../validators/category.js';
import { create, findAll, remove, update } from '../services/categoryService.js';

// Controller สำหรับจัดการหมวดหมู่บทความ (Admin)
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export const listCategoriesHandler: AsyncHandler = async (_req, res, next) => {
  try {
    const categories = await findAll();
    sendSuccess(res, categories);
  } catch (error) {
    next(error);
  }
};

export const createCategoryHandler: AsyncHandler = async (req, res, next) => {
  try {
    const payload = createCategorySchema.parse(req.body);
    const category = await create(payload);
    sendSuccess(res, category, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateCategoryHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = categoryIdSchema.parse(req.params);
    const payload = updateCategorySchema.parse(req.body);
    const category = await update(id, payload);

    if (!category) {
      sendError(res, 'CATEGORY_NOT_FOUND', 'ไม่พบหมวดหมู่', 404);
      return;
    }

    sendSuccess(res, category);
  } catch (error) {
    next(error);
  }
};

export const deleteCategoryHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = categoryIdSchema.parse(req.params);
    const result = await remove(id);

    if (result.status === 'notFound') {
      sendError(res, 'CATEGORY_NOT_FOUND', 'ไม่พบหมวดหมู่', 404);
      return;
    }

    if (result.status === 'hasArticles') {
      sendError(res, 'CATEGORY_HAS_ARTICLES', 'ไม่สามารถลบหมวดหมู่ที่มีบทความอยู่', 400, {
        articles: result.category._count.articles,
      });
      return;
    }

    sendSuccess(res, { id: result.category.id });
  } catch (error) {
    next(error);
  }
};
