import { Router, type Request, type Response } from 'express';
import { sendSuccess } from '../utils/response.js';
import { authRouter } from './auth.js';
import { articlesRouter } from './articles.js';
import { categoriesRouter } from './categories.js';
import { tagsRouter } from './tags.js';
import { publicRouter } from './public.js';

export const apiRouter: Router = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  return sendSuccess(res, { status: 'ok', uptime: process.uptime() });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/admin/articles', articlesRouter);
apiRouter.use('/admin/categories', categoriesRouter);
apiRouter.use('/admin/tags', tagsRouter);
apiRouter.use('/public', publicRouter);

export default apiRouter;
