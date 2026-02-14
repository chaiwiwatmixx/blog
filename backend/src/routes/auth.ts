import { Router, type RequestHandler, type Request, type Response, type NextFunction } from 'express';
import { loginHandler, logoutHandler, meHandler } from '../controllers/authController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema } from '../validators/auth.js';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<void | Response> | void | Response;

const asyncHandler = (handler: AsyncRequestHandler): RequestHandler => {
  return (req, res, next) => {
    void Promise.resolve(handler(req, res, next)).catch(next);
  };
};

export const authRouter: Router = Router();

authRouter.post('/login', authRateLimiter, validate(loginSchema), asyncHandler(loginHandler));
authRouter.post('/logout', asyncHandler(requireAdmin), asyncHandler(logoutHandler));
authRouter.get('/me', asyncHandler(requireAdmin), asyncHandler(meHandler));

export default authRouter;
