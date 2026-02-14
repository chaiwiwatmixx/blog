import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodSchema } from 'zod';
import { sendError } from '../utils/response.js';

export type RequestLocation = 'body' | 'query' | 'params';

export const validate = (
  schema: ZodSchema,
  location: RequestLocation = 'body',
): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const payload = req[location] as unknown;
    const result = schema.safeParse(payload);

    if (!result.success) {
      sendError(res, 'VALIDATION_ERROR', 'ข้อมูลไม่ถูกต้อง', 400, result.error.flatten());
      return;
    }

    // Overwrite validated data to ensure downstream uses parsed types
    (req as Record<RequestLocation, unknown>)[location] = result.data;
    next();
  };
};
