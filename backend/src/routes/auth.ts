import { Router, type RequestHandler } from 'express';
import { loginHandler, logoutHandler, meHandler } from '../controllers/authController.js';
import { requireAdmin } from '../middlewares/auth.js';
import { authRateLimiter } from '../middlewares/rateLimiter.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema } from '../validators/auth.js';

const asyncHandler = (handler: RequestHandler): RequestHandler => {
  return (req, res, next) => {
    void Promise.resolve(handler(req, res, next)).catch(next);
  };
};

export const authRouter: Router = Router();

authRouter.post('/login', authRateLimiter, validate(loginSchema), asyncHandler(loginHandler));
authRouter.post('/logout', requireAdmin, asyncHandler(logoutHandler));
authRouter.get('/me', requireAdmin, asyncHandler(meHandler));

export default authRouter;
