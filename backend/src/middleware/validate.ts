import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/errors';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          first ? `${first.path.join('.') || 'body'}: ${first.message}` : 'Invalid request payload.'
        )
      );
    }
    req.body = parsed.data;
    return next();
  };
}
