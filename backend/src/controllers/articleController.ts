import type { NextFunction, Request, Response } from 'express';
import { create, findById, list, publish, remove, unpublish, update } from '../services/articleService.js';
import type { AuthenticatedRequest } from '../middlewares/auth.js';
import { articleIdSchema, createArticleSchema, listArticlesSchema, updateArticleSchema } from '../validators/article.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { logAdminAction } from '../utils/logger.js';

// Controller สำหรับจัดการบทความฝั่งผู้ดูแลระบบ (CRUD + publish/unpublish)
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export const listArticlesHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { page, limit, status, categoryId, search } = listArticlesSchema.parse(req.query);
    const { items, total } = await list({
      page,
      limit,
      status,
      ...(categoryId ? { categoryId } : {}),
      ...(search ? { search } : {}),
    });

    sendSuccess(res, items, { page, limit, total });
  } catch (error) {
    next(error);
  }
};

export const getArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = articleIdSchema.parse(req.params);
    const article = await findById(id);
    if (!article) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    sendSuccess(res, article);
  } catch (error) {
    next(error);
  }
};

export const createArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (!adminId) {
      sendError(res, 'UNAUTHORIZED', 'กรุณาเข้าสู่ระบบ', 401);
      return;
    }
    const payload = createArticleSchema.parse(req.body);
    const { slug, imageUrl, videoUrl, tagIds, ...rest } = payload;
    const article = await create(
      {
        ...rest,
        ...(slug !== undefined ? { slug } : {}),
        ...(imageUrl !== undefined ? { imageUrl } : {}),
        ...(videoUrl !== undefined ? { videoUrl } : {}),
        ...(tagIds ? { tagIds } : {}),
      },
      adminId,
    );
    
    // บันทึก log admin action
    logAdminAction('CREATE_ARTICLE', adminId, {
      articleId: article.id,
      title: article.title,
      slug: article.slug,
    });
    
    sendSuccess(res, article, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const updateArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = articleIdSchema.parse(req.params);
    const payload = updateArticleSchema.parse(req.body);
    const { imageUrl, videoUrl, tagIds, ...rest } = payload;
    const article = await update(id, {
      ...rest,
      ...(imageUrl !== undefined ? { imageUrl } : {}),
      ...(videoUrl !== undefined ? { videoUrl } : {}),
      ...(tagIds ? { tagIds } : {}),
    });
    if (!article) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UPDATE_ARTICLE', adminId, {
        articleId: id,
        title: article.title,
      });
    }

    sendSuccess(res, article);
  } catch (error) {
    next(error);
  }
};

export const deleteArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = articleIdSchema.parse(req.params);
    const deleted = await remove(id);
    if (!deleted) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('DELETE_ARTICLE', adminId, {
        articleId: id,
      });
    }

    sendSuccess(res, { id });
  } catch (error) {
    next(error);
  }
};

export const publishArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = articleIdSchema.parse(req.params);
    const article = await publish(id);
    if (!article) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('PUBLISH_ARTICLE', adminId, {
        articleId: id,
        title: article.title,
      });
    }

    sendSuccess(res, article);
  } catch (error) {
    next(error);
  }
};

export const unpublishArticleHandler: AsyncHandler = async (req, res, next) => {
  try {
    const { id } = articleIdSchema.parse(req.params);
    const article = await unpublish(id);
    if (!article) {
      sendError(res, 'ARTICLE_NOT_FOUND', 'ไม่พบบทความที่ต้องการ', 404);
      return;
    }

    // บันทึก log admin action
    const authReq = req as AuthenticatedRequest;
    const adminId = authReq.admin?.id;
    if (adminId) {
      logAdminAction('UNPUBLISH_ARTICLE', adminId, {
        articleId: id,
        title: article.title,
      });
    }

    sendSuccess(res, article);
  } catch (error) {
    next(error);
  }
};
