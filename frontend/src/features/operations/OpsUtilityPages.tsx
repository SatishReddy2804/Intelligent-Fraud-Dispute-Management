import { Link } from 'react-router-dom';
import { ThemeControls } from '@/components/ui/ThemeControls';
import { useAuth } from '@/services/auth/AuthProvider';

export function InvestigationTasksPage() {
  return (
    <div className="surface-card rounded-2xl p-6 space-y-3">
      <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
        Investigation Tasks
      </h2>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        Investigation tasks are linked per case in ServiceNow and surfaced inside each case&apos;s{' '}
        <strong>Case 360</strong> workspace (<span className="font-mono">bfd_console_api/case360</span>). Select a case
        from the Case Queue or My Work to inspect its tasks.
      </p>
      <div className="flex gap-3 pt-1">
        <Link
          to="/ops/my-work"
          className="rounded-xl px-4 py-2 text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
        >
          Open My Work
        </Link>
        <Link
          to="/ops/queue"
          className="rounded-xl border px-4 py-2 text-xs font-semibold"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          Browse Case Queue
        </Link>
      </div>
    </div>
  );
}

export function OpsCommunicationsPage() {
  return (
    <div className="surface-card rounded-2xl p-6 space-y-3">
      <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
        Customer Communications Centre
      </h2>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        Customer-visible communications and pending information requests are tracked per case inside{' '}
        <strong>Case 360</strong>. Use the Pending Customer Information queue to review cases awaiting replies.
      </p>
      <Link
        to="/ops/queue?key=pending_customer_information"
        className="inline-block rounded-xl px-4 py-2 text-xs font-semibold"
        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
      >
        View Pending Customer Queue
      </Link>
    </div>
  );
}

export function OpsSettingsPage() {
  const { user } = useAuth();
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
          Appearance & Theme Settings
        </h2>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Customize Light/Dark/System mode and SafeTrace accent themes across both portals.
        </p>
        <ThemeControls />
      </div>

      <div className="surface-card rounded-2xl p-6 space-y-2 text-xs">
        <h2 className="text-base font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Session & Environment
        </h2>
        <p>
          Signed-in User: <strong>{user?.displayName}</strong> (<span className="font-mono">{user?.username}</span>)
        </p>
        <p>
          ServiceNow Scope: <span className="font-mono">x_1755386_safetr_0</span>
        </p>
        <p>
          API Gateway: <span className="font-mono">{import.meta.env.VITE_API_BASE_URL || 'http://localhost:10000'}</span>
        </p>
      </div>
    </div>
  );
}
