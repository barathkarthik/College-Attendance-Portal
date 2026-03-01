import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { config } from '../config';

interface ErrorResponse {
  success: false;
  error: string;
  code?: string;
  statusCode: number;
  stack?: string;
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    const response: ErrorResponse = {
      success: false,
      error: err.message,
      code: err.code,
      statusCode: err.statusCode,
    };
    if (config.env === 'development' && err.stack) {
      response.stack = err.stack;
    }
    res.status(err.statusCode).json(response);
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      error: 'Invalid token',
      code: 'INVALID_TOKEN',
      statusCode: 401,
    });
    return;
  }

  if (err.name === 'MulterError') {
    const msg =
      err.message === 'File too large'
        ? 'File size exceeds 5MB limit'
        : err.message;
    res.status(400).json({
      success: false,
      error: msg,
      code: 'MULTER_ERROR',
      statusCode: 400,
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      error: 'Token expired',
      code: 'TOKEN_EXPIRED',
      statusCode: 401,
    });
    return;
  }

  const statusCode = 500;
  const response: ErrorResponse = {
    success: false,
    error: config.env === 'production' ? 'Internal server error' : err.message,
    statusCode,
  };
  if (config.env === 'development' && err.stack) {
    response.stack = err.stack;
  }
  res.status(statusCode).json(response);
};
