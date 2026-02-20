import { Router, type Request, type Response } from 'express';
import { sendSuccess } from '../utils/response.js';
import { authRouter } from './auth.js';
import { articlesRouter } from './articles.js';
import { categoriesRouter } from './categories.js';
import { tagsRouter } from './tags.js';
import { publicRouter } from './public.js';
import { instructorsRouter } from './instructors.js';
import { coursesRouter } from './courses.js';

export const apiRouter: Router = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  return sendSuccess(res, { status: 'ok', uptime: process.uptime() });
});

apiRouter.use('/auth', authRouter);
// กลุ่ม Admin
apiRouter.use('/admin/articles', articlesRouter);
apiRouter.use('/admin/categories', categoriesRouter);
apiRouter.use('/admin/tags', tagsRouter);
apiRouter.use('/admin/instructors', instructorsRouter);
apiRouter.use('/admin/courses', coursesRouter);
// กลุ่ม Public
apiRouter.use('/public', publicRouter);

export default apiRouter;
