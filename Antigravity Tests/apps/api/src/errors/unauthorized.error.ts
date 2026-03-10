import { AppError } from './base.error.js';

/**
 * 401 — Authentication required or invalid credentials.
 * Used for missing/expired tokens, wrong passwords, etc.
 */
export class UnauthorizedError extends AppError {
  public readonly statusCode = 401;
  public readonly code: string;

  constructor(
    message: string = 'Authentication required',
    code: string = 'UNAUTHORIZED',
    options?: { cause?: Error }
  ) {
    super(message, options);
    this.code = code;
  }
}

/**
 * Pre-built variants for common auth scenarios.
 */
export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super('Invalid email or password', 'INVALID_CREDENTIALS');
  }
}

export class TokenExpiredError extends UnauthorizedError {
  constructor() {
    super('Access token has expired', 'TOKEN_EXPIRED');
  }
}

export class InvalidTokenError extends UnauthorizedError {
  constructor() {
    super('Invalid or malformed token', 'INVALID_TOKEN');
  }
}

export class InvalidRefreshTokenError extends UnauthorizedError {
  constructor() {
    super('Refresh token is invalid or expired', 'INVALID_REFRESH_TOKEN');
  }
}
