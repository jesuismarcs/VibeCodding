import { AppError } from './base.error.js';

/**
 * 404 — Requested resource does not exist.
 * Includes the entity type for context.
 */
export class NotFoundError extends AppError {
  public readonly statusCode = 404;
  public readonly code = 'NOT_FOUND';
  public readonly entity: string;

  constructor(entity: string, id?: string) {
    const message = id
      ? `${entity} with id '${id}' not found`
      : `${entity} not found`;
    super(message);
    this.entity = entity;
  }
}
