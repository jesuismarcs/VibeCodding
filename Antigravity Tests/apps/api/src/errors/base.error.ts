// ============================================
// FinFlow — Base Application Error
// ============================================

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

/**
 * Base error class for all application errors.
 *
 * `isOperational` distinguishes expected errors (bad input, not found)
 * from unexpected bugs. Operational errors are safely returned to clients;
 * non-operational errors trigger alerts and return a generic 500.
 */
export abstract class AppError extends Error {
  public abstract readonly statusCode: number;
  public abstract readonly code: string;
  public readonly isOperational: boolean;
  public readonly timestamp: Date;

  constructor(
    message: string,
    options: { isOperational?: boolean; cause?: Error } = {}
  ) {
    super(message, { cause: options.cause });
    this.name = this.constructor.name;
    this.isOperational = options.isOperational ?? true;
    this.timestamp = new Date();

    // Maintains proper stack trace in V8
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Serialize to a consistent API response shape.
   * Subclasses can override to add extra fields (e.g. fieldErrors).
   */
  toJSON(requestId?: string): ErrorResponse {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        ...(requestId && { requestId }),
      },
    };
  }
}
