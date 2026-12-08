import React from 'react';
import { AlertTriangle, Inbox, RefreshCw, ShieldAlert } from 'lucide-react';

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <div className="surface-card rounded-xl p-5 animate-pulse">
      <div className="h-4 w-1/3 rounded mb-4" style={{ backgroundColor: 'var(--bg-surface-muted)' }} />
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-3 rounded"
            style={{
              width: `${85 - i * 12}%`,
              backgroundColor: 'var(--bg-surface-muted)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-xl px-6 py-12 text-center">
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-muted)' }}
      >
        <Inbox className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load ServiceNow data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="rounded-xl border p-6"
      role="alert"
      style={{
        backgroundColor: 'var(--status-danger-bg)',
        borderColor: 'var(--status-danger)',
      }}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--status-danger)' }} />
        <div className="flex-1">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {message}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function UnauthorizedState({ message }: { message: string }) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-xl px-6 py-14 text-center">
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--status-warning-bg)', color: 'var(--status-warning)' }}
      >
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
        Access Restricted
      </h2>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {message}
      </p>
    </div>
  );
}
