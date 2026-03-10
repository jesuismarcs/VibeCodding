import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError, ValidationError, DatabaseError } from '../errors/index.js';

/**
 * Global error handler.
 *
 * Catches ALL errors, maps them to a consistent API response,
 * and ensures the app never crashes from an unhandled error.
 *
 * Uses `instanceof` checks — no fragile string matching.
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // --- 1. Zod validation errors → wrap in ValidationError ---
  if (err instanceof ZodError) {
    const validationError = ValidationError.fromZod(err);
    res.status(validationError.statusCode).json(validationError.toJSON());
    return;
  }

  // --- 2. Our custom AppError hierarchy ---
  if (err instanceof AppError) {
    // Log non-operational (unexpected) errors at error level
    if (!err.isOperational) {
      console.error('[UNEXPECTED ERROR]', {
        code: err.code,
        message: err.message,
        stack: err.stack,
        cause: err.cause,
      });
    }

    // For non-operational errors, don't leak internal details
    if (!err.isOperational) {
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred',
        },
      });
      return;
    }

    res.status(err.statusCode).json(err.toJSON());
    return;
  }

  // --- 3. Prisma errors → wrap in DatabaseError ---
  if (
    err instanceof Prisma.PrismaClientKnownRequestError ||
    err instanceof Prisma.PrismaClientValidationError
  ) {
    const dbError = new DatabaseError(err.message, { cause: err });
    console.error('[DATABASE ERROR]', {
      code: (err as any).code,
      message: err.message,
      stack: err.stack,
    });

    res.status(dbError.statusCode).json({
      success: false,
      error: {
        code: dbError.code,
        message: 'A database error occurred',
      },
    });
    return;
  }

  // --- 4. Unknown/unexpected errors → 500 ---
  console.error('[UNHANDLED ERROR]', {
    name: err.name,
    message: err.message,
    stack: err.stack,
  });

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message:
        process.env.NODE_ENV === 'development'
          ? err.message
          : 'An unexpected error occurred',
    },
  });
};
