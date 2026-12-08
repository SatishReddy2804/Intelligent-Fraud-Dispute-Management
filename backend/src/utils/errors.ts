export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'SERVICENOW_UNAVAILABLE'
  | 'SERVICENOW_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'UNSUPPORTED_OPERATION'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  public readonly status: number;
  public readonly code: ErrorCode;
  public readonly details?: unknown;

  constructor(status: number, code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function okResponse<T>(data: T, message = 'Request completed successfully') {
  return {
    success: true as const,
    data,
    message,
  };
}

export function errorResponse(code: string, message: string, requestId?: string) {
  return {
    success: false as const,
    error: {
      code,
      message,
      ...(requestId ? { requestId } : {}),
    },
  };
}
