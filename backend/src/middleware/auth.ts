import { NextFunction, Request, Response } from 'express';
import { getSession, SessionUser } from '../services/sessionStore';
import { AppError } from '../utils/errors';

declare global {
  namespace Express {
    interface Request {
      authSession?: {
        token: string;
        user: SessionUser;
        basicAuthHeader: string;
        expiresAt: number;
      };
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.header('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required.'));
  }
  const token = match[1].trim();
  const session = getSession(token);
  if (!session) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Your session has expired or is invalid. Please sign in again.'));
  }
  req.authSession = { token, ...session };
  return next();
}

export function requireStaff(req: Request, _res: Response, next: NextFunction) {
  if (!req.authSession) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required.'));
  }
  if (!req.authSession.user.hasStaffAccess) {
    return next(new AppError(403, 'FORBIDDEN', 'Operations staff role is required for this resource.'));
  }
  return next();
}

export function requireCustomer(req: Request, _res: Response, next: NextFunction) {
  if (!req.authSession) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required.'));
  }
  if (!req.authSession.user.hasCustomerAccess) {
    return next(
      new AppError(403, 'FORBIDDEN', 'No SafeTrace customer profile is linked to your signed-in account.')
    );
  }
  return next();
}
