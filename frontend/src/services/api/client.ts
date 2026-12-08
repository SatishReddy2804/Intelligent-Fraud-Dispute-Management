import { ApiErrorPayload, ApiSuccess } from '@/types/api';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:10000').replace(/\/+$/, '');
const TOKEN_KEY = 'safetrace-session-token';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let onUnauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorizedHandler = fn;
}

export function getStoredToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST';
    body?: unknown;
    signal?: AbortSignal;
    skipAuthRedirect?: boolean;
  } = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(
      0,
      'NETWORK_UNAVAILABLE',
      'Unable to connect to the SafeTrace integration server. Check your connection or backend availability.'
    );
  }

  let json: ApiSuccess<T> | ApiErrorPayload | null = null;
  try {
    json = (await res.json()) as ApiSuccess<T> | ApiErrorPayload;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const errCode = json && !json.success ? json.error.code : 'SERVER_ERROR';
    const errMsg =
      json && !json.success ? json.error.message : `Request failed with status ${res.status}.`;
    if (res.status === 401 && !options.skipAuthRedirect && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }
    throw new ApiClientError(res.status, errCode, errMsg);
  }

  if (!json || !json.success) {
    throw new ApiClientError(res.status, 'INVALID_RESPONSE', 'Unexpected response format from server.');
  }

  return json.data;
}
