import { Router, type Request, type Response } from 'express';
import { sendSuccess } from '../utils/response.js';

export const apiRouter: Router = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  return sendSuccess(res, { status: 'ok', uptime: process.uptime() });
});

export default apiRouter;
