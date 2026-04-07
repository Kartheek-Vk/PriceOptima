import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';
import { AppError } from '../utils/app-error.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND'
  });
};

export const errorHandler = (error, req, res, next) => {
  logger.error(error.message, {
    path: req.originalUrl,
    method: req.method,
    stack: error.stack
  });

  if (error instanceof ZodError) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: error.flatten()
    });
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      status: 'error',
      message: error.message,
      code: error.code,
      ...(error.details ? { details: error.details } : {})
    });
  }

  return res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    code: 'INTERNAL_ERROR'
  });
};
