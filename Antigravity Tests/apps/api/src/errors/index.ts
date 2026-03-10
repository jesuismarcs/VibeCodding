// ============================================
// FinFlow — Error Classes (Barrel Export)
// ============================================

export { AppError, type ErrorResponse } from './base.error.js';
export { ValidationError } from './validation.error.js';
export {
  UnauthorizedError,
  InvalidCredentialsError,
  TokenExpiredError,
  InvalidTokenError,
  InvalidRefreshTokenError,
} from './unauthorized.error.js';
export { ForbiddenError, PlanLimitError } from './forbidden.error.js';
export { NotFoundError } from './not-found.error.js';
export { ConflictError, EmailExistsError } from './conflict.error.js';
export { DatabaseError } from './database.error.js';
