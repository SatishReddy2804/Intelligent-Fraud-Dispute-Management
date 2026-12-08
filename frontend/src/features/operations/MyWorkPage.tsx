import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { operationsApi } from '@/services/api/operationsApi';

export function MyWorkPage() {
  const workQuery = useQuery({
    queryKey: ['ops', 'my-work'],
    queryFn: () => operationsApi.getMyWork(50),
  });

  if (workQuery.isLoading) return <SkeletonCard rows={6} />;
  if (workQuery.error || !workQuery.data) {
    return (
      <ErrorState
        message={workQuery.error instanceof Error ? workQuery.error.message : 'Unable to load My Work.'}
        onRetry={() => workQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-2xl p-5 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Workload for {workQuery.data.user}
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Member of {workQuery.data.group_count} ServiceNow assignment group(s)
          </p>
        </div>
      </div>

      {workQuery.data.sections.map((sec) => (
        <section key={sec.key} className="surface-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {sec.title} ({sec.count})
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {sec.description}
              </p>
            </div>
          </div>

          {sec.rows.length === 0 ? (
            <EmptyState title="Queue clear" description="No open cases in this section." />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {sec.rows.map((r) => (
                <Link
                  key={r.sys_id}
                  to={`/ops/case360/${r.sys_id}`}
                  className="rounded-xl border p-4 transition-opacity hover:opacity-90 block"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      {r.case_number}
                    </span>
                    <StatusBadge value={r.sla_status} label={r.sla_status.replace('_', ' ')} />
                  </div>
                  <p className="mt-1.5 text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {r.case_type_label} • {r.customer_label}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    <span>{r.priority_label}</span>
                    <span className="font-mono font-bold">
                      {r.currency} {r.disputed_amount.toLocaleString()}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
