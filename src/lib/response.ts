import type { Response } from "express";

export interface SuccessBody<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function sendSuccess<T>(res: Response, data: T, message?: string, statusCode = 200) {
  const body: SuccessBody<T> = message ? { success: true, message, data } : { success: true, data };
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
) {
  const body: ErrorBody = {
    success: false,
    error: details === undefined ? { code, message } : { code, message, details },
  };
  return res.status(statusCode).json(body);
}
