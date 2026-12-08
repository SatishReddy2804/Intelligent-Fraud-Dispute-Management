import { env } from '../config/env';
import { AppError } from '../utils/errors';
import { log } from '../utils/logger';

export const SN_BASE = {
  portal: '/api/x_1755386_safetr_0/bfd_portal_api',
  agent: '/api/x_1755386_safetr_0/bfd_agent_api',
  console: '/api/x_1755386_safetr_0/bfd_console_api',
} as const;

interface SnRequestOptions {
  method: 'GET' | 'POST';
  path: string;
  authHeader: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  requestId?: string;
}

function buildUrl(path: string, query?: Record<string, string | number | undefined>): string {
  if (!env.servicenowInstanceUrl) {
    throw new AppError(
      503,
      'SERVICENOW_UNAVAILABLE',
      'ServiceNow instance URL is not configured on the integration server.'
    );
  }
  const url = new URL(`${env.servicenowInstanceUrl}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }
  }
  return url.toString();
}

function mapSnStatusToError(status: number, code: string, message: string): AppError {
  if (status === 400) return new AppError(400, 'VALIDATION_ERROR', message);
  if (status === 401) return new AppError(401, 'UNAUTHORIZED', message || 'ServiceNow authentication failed.');
  if (status === 403) return new AppError(403, 'FORBIDDEN', message || 'Not authorized for this ServiceNow resource.');
  if (status === 404) return new AppError(404, 'NOT_FOUND', message || 'Requested record was not found.');
  if (status === 409) return new AppError(409, 'CONFLICT', message || 'Conflict with existing record state.');
  if (status >= 500) return new AppError(502, 'SERVICENOW_ERROR', message || `ServiceNow returned ${status} (${code}).`);
  return new AppError(status, 'SERVICENOW_ERROR', message);
}

export async function callServiceNow<T = unknown>(opts: SnRequestOptions): Promise<T> {
  const url = buildUrl(opts.path, opts.query);
  const maxAttempts = opts.method === 'GET' ? 2 : 1; // Never retry non-idempotent POSTs

  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        method: opts.method,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: opts.authHeader,
        },
        body: opts.method === 'POST' && opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: AbortSignal.timeout(env.servicenowTimeoutMs),
      });

      const text = await res.text();
      let json: Record<string, unknown> = {};
      if (text) {
        try {
          json = JSON.parse(text) as Record<string, unknown>;
        } catch {
          json = {};
        }
      }

      if (!res.ok) {
        // Retry transient 502/503/504 only for GET
        if (attempt < maxAttempts && [502, 503, 504].includes(res.status)) {
          await new Promise((r) => setTimeout(r, 300));
          continue;
        }
        const snErr = (json.error as { code?: string; message?: string; detail?: string } | undefined) || {};
        const msg = snErr.message || snErr.detail || `ServiceNow request failed with status ${res.status}.`;
        throw mapSnStatusToError(res.status, snErr.code || 'servicenow_error', msg);
      }

      // ServiceNow Scripted REST APIs sometimes wrap in { result: ... } or return body directly
      if (json && typeof json === 'object' && 'result' in json && Object.keys(json).length === 1) {
        return json.result as T;
      }
      return json as T;
    } catch (err) {
      if (err instanceof AppError) throw err;
      lastErr = err;
      const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      if (attempt < maxAttempts && !isTimeout) {
        await new Promise((r) => setTimeout(r, 300));
        continue;
      }
      log('error', 'ServiceNow upstream request failed', {
        requestId: opts.requestId,
        path: opts.path,
        method: opts.method,
        error: err instanceof Error ? err.message : String(err),
      });
      throw new AppError(
        503,
        'SERVICENOW_UNAVAILABLE',
        isTimeout
          ? 'ServiceNow did not respond in time. Please try again.'
          : 'Unable to reach the ServiceNow instance. Please verify connectivity.'
      );
    }
  }

  throw lastErr instanceof AppError
    ? lastErr
    : new AppError(503, 'SERVICENOW_UNAVAILABLE', 'ServiceNow is temporarily unavailable.');
}
