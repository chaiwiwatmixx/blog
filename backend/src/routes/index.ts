import { Router, type Request, type Response } from 'express';
import { sendSuccess } from '../utils/response.js';
import { authRouter } from './auth.js';
import { articlesRouter } from './articles.js';

export const apiRouter: Router = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  return sendSuccess(res, { status: 'ok', uptime: process.uptime() });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/admin/articles', articlesRouter);

export default apiRouter;
