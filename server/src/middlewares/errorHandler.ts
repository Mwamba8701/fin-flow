import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

function isPrismaKnownRequestError(error: unknown): error is { message: string; code: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    typeof (error as { code: unknown }).code === 'string' &&
    typeof (error as { message: unknown }).message === 'string'
  );
}

export function notFoundHandler(_: Request, res: Response) {
  res.status(404).json({
    error: {
      message: 'Route not found',
    },
  });
}

export function errorHandler(error: unknown, _: Request, res: Response, __: NextFunction) {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        message: 'Validation failed',
        issues: error.flatten(),
      },
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: {
        message: error.message,
      },
    });
    return;
  }

  if (isPrismaKnownRequestError(error)) {
    res.status(400).json({
      error: {
        message: error.message,
        code: error.code,
      },
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: {
      message: 'Internal server error',
    },
  });
}
