import { Router } from 'express';
import { env } from '../config/env';
import { okResponse } from '../utils/errors';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json(
    okResponse(
      {
        status: 'ok',
        service: 'safetrace-integration-backend',
        environment: env.nodeEnv,
        servicenowConfigured: Boolean(env.servicenowInstanceUrl),
        timestamp: new Date().toISOString(),
      },
      'SafeTrace integration service is healthy'
    )
  );
});
