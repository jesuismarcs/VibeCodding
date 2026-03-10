import { Request, Response, NextFunction } from 'express';

/**
 * Wraps async Express route handlers/controllers to automatically pass any
 * rejected Promises to the next() error handler, removing the need for
 * repetitive try/catch blocks in every controller.
 */
export const catchAsync = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any> | any
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
