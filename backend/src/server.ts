import { createApp } from './app';
import { env } from './config/env';
import { log } from './utils/logger';

const app = createApp();

app.listen(env.port, '0.0.0.0', () => {
  log('info', 'SafeTrace integration backend listening', {
    port: env.port,
    nodeEnv: env.nodeEnv,
    servicenowConfigured: Boolean(env.servicenowInstanceUrl),
    allowedOrigins: env.allowedOrigins,
  });
});
