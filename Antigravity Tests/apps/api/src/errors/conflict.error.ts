import { AppError } from './base.error.js';

/**
 * 409 — Resource conflict (duplicate, state conflict).
 * Used for duplicate emails, categories with transactions, etc.
 */
export class ConflictError extends AppError {
  public readonly statusCode = 409;
  public readonly code: string;

  constructor(
    message: string = 'Resource conflict',
    code: string = 'CONFLICT',
    options?: { cause?: Error }
  ) {
    super(message, options);
    this.code = code;
  }
}

/**
 * Email-specific duplicate variant.
 */
export class EmailExistsError extends ConflictError {
  constructor() {
    super('An account with this email already exists', 'EMAIL_EXISTS');
  }
}
