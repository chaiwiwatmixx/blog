import type { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../utils/response.js';
import { categoryIdSchema, createCategorySchema, updateCategorySchema } from '../validators/category.js';
import { create, findAll, remove, update } from '../services/categoryService.js';
import { logAdminAction } from '../utils/logger.js';
import type { AuthenticatedRequest } from '../middlewares/auth.js';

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
    
    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('CREATE_CATEGORY', adminId, {
        categoryId: category.id,
        name: category.name,
        slug: category.slug,
      });
    }
    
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

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UPDATE_CATEGORY', adminId, {
        categoryId: id,
        name: category.name,
      });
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

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('DELETE_CATEGORY', adminId, {
        categoryId: id,
        name: result.category.name,
      });
    }

    sendSuccess(res, { id: result.category.id });
  } catch (error) {
    next(error);
  }
};
