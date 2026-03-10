import { AppError } from './base.error.js';

/**
 * 500 — Database/infrastructure errors.
 * Always non-operational: these represent unexpected failures.
 * The message is logged but NOT sent to the client.
 */
export class DatabaseError extends AppError {
  public readonly statusCode = 500;
  public readonly code = 'DATABASE_ERROR';

  constructor(message: string = 'A database error occurred', options?: { cause?: Error }) {
    super(message, { ...options, isOperational: false });
  }
}
