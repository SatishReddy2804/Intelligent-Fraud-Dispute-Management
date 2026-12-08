import 'dotenv/config';
import crypto from 'crypto';

function parseOrigins(): string[] {
  const raw = [process.env.ALLOWED_ORIGINS, process.env.FRONTEND_ORIGIN]
    .filter(Boolean)
    .join(',');
  const set = new Set(
    raw
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );
  if (set.size === 0 && process.env.NODE_ENV !== 'production') {
    set.add('http://localhost:5173');
    set.add('http://localhost:4173');
  }
  return Array.from(set);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Math.max(1, parseInt(process.env.PORT || '10000', 10) || 10000),
  servicenowInstanceUrl: (process.env.SERVICENOW_INSTANCE_URL || '').trim().replace(/\/+$/, ''),
  servicenowTimeoutMs: Math.max(2000, parseInt(process.env.SERVICENOW_TIMEOUT_MS || '15000', 10) || 15000),
  sessionSecret: (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex'),
  sessionTtlMs: Math.max(5, parseInt(process.env.SESSION_TTL_MINUTES || '480', 10) || 480) * 60 * 1000,
  allowedOrigins: parseOrigins(),
};
