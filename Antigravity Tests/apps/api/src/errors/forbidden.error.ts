import { AppError } from './base.error.js';

/**
 * 403 — User is authenticated but lacks permission.
 * Used for freemium limits, system category protection, etc.
 */
export class ForbiddenError extends AppError {
  public readonly statusCode = 403;
  public readonly code: string;

  constructor(
    message: string = 'You do not have permission to perform this action',
    code: string = 'FORBIDDEN',
    options?: { cause?: Error }
  ) {
    super(message, options);
    this.code = code;
  }
}

/**
 * Freemium-specific: user hit a plan limit.
 */
export class PlanLimitError extends ForbiddenError {
  public readonly resource: string;
  public readonly limit: number;

  constructor(resource: string, limit: number) {
    super(
      `Free plan allows up to ${limit} ${resource}. Upgrade to Premium for unlimited access.`,
      'PLAN_LIMIT_REACHED'
    );
    this.resource = resource;
    this.limit = limit;
  }
}
