import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { requestContext } from './middleware/requestContext';
import { authRouter } from './routes/auth';
import { customerRouter } from './routes/customer';
import { healthRouter } from './routes/health';
import { operationsRouter } from './routes/operations';
import { triageRouter } from './routes/triage';
import { AppError, errorResponse } from './utils/errors';
import { log } from './utils/logger';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (env.allowedOrigins.includes(normalized)) {
          return callback(null, true);
        }
        return callback(new AppError(403, 'FORBIDDEN', `Origin ${origin} is not allowed by CORS policy.`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    })
  );

  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
      message: errorResponse('RATE_LIMITED', 'Too many requests, please slow down.'),
    })
  );

  app.use(express.json({ limit: '8mb' }));
  app.use(requestContext);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/customer', customerRouter);
  app.use('/api/operations', operationsRouter);
  app.use('/api/triage', triageRouter);

  app.use((_req, _res, next) => {
    next(new AppError(404, 'UNSUPPORTED_OPERATION', 'The requested API endpoint does not exist.'));
  });

  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.status).json(errorResponse(err.code, err.message, req.requestId));
      return;
    }

    log('error', 'Unhandled server error', {
      requestId: req.requestId,
      error: err instanceof Error ? err.message : String(err),
    });

    res
      .status(500)
      .json(errorResponse('INTERNAL_ERROR', 'An unexpected error occurred on the integration server.', req.requestId));
  });

  return app;
}
