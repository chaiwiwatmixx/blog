import { Response } from 'express';
import {
  ApiError,
  ApiErrorResponse,
  ApiMeta,
  ApiResponse,
  ApiSuccessResponse,
} from '../types/index.js';

export function sendSuccess<T>(
  res: Response,
  data: T,
  meta?: ApiMeta,
  status = 200,
): Response {
  const payload: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(meta ? { meta } : {}),
  };

  return res.status(status).json(payload);
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  status = 400,
  details?: ApiError['details'],
): Response {
  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };

  return res.status(status).json(payload as ApiResponse<never>);
}
