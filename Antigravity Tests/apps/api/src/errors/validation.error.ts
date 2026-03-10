import { ZodError, ZodIssue } from 'zod';
import { AppError, type ErrorResponse } from './base.error.js';

/**
 * Thrown when input validation fails (Zod or manual).
 * Includes per-field error details for frontend consumption.
 */
export class ValidationError extends AppError {
  public readonly statusCode = 400;
  public readonly code = 'VALIDATION_ERROR';
  public readonly fieldErrors: Record<string, string[]>;

  constructor(
    message: string = 'Invalid input data',
    fieldErrors: Record<string, string[]> = {},
    options?: { cause?: Error }
  ) {
    super(message, options);
    this.fieldErrors = fieldErrors;
  }

  /**
   * Factory: create a ValidationError from a ZodError.
   */
  static fromZod(zodError: ZodError): ValidationError {
    const fieldErrors: Record<string, string[]> = {};

    zodError.issues.forEach((issue: ZodIssue) => {
      const path = issue.path.join('.') || '_root';
      if (!fieldErrors[path]) {
        fieldErrors[path] = [];
      }
      fieldErrors[path].push(issue.message);
    });

    return new ValidationError('Invalid input data', fieldErrors, {
      cause: zodError,
    });
  }

  toJSON(requestId?: string): ErrorResponse {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        details: this.fieldErrors,
        ...(requestId && { requestId }),
      },
    };
  }
}
