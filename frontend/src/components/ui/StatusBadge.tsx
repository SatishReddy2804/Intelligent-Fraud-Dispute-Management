type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const TONE_MAP: Record<string, Tone> = {
  critical: 'danger',
  p1: 'danger',
  breached: 'danger',
  high: 'warning',
  p2: 'warning',
  at_risk: 'warning',
  pending_customer_information: 'warning',
  pending_approval: 'warning',
  reopened: 'warning',
  medium: 'info',
  p3: 'info',
  triage: 'info',
  under_investigation: 'info',
  action_taken: 'info',
  low: 'success',
  p4: 'success',
  on_track: 'success',
  resolved: 'success',
  closed: 'neutral',
  posted: 'success',
  pending: 'warning',
  failed: 'danger',
  declined: 'danger',
  reversed: 'info',
};

export function StatusBadge({ value, label }: { value: string; label?: string }) {
  const tone: Tone = TONE_MAP[value?.toLowerCase?.()] || 'neutral';

  const styles: Record<Tone, { bg: string; color: string }> = {
    neutral: { bg: 'var(--bg-surface-muted)', color: 'var(--text-secondary)' },
    info: { bg: 'var(--status-info-bg)', color: 'var(--status-info)' },
    success: { bg: 'var(--status-success-bg)', color: 'var(--status-success)' },
    warning: { bg: 'var(--status-warning-bg)', color: 'var(--status-warning)' },
    danger: { bg: 'var(--status-danger-bg)', color: 'var(--status-danger)' },
  };

  const s = styles[tone];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap"
      style={{ backgroundColor: s.bg, color: s.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.color }} />
      {label || value || '—'}
    </span>
  );
}
