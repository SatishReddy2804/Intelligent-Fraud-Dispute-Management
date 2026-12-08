import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, ArrowRight, Clock, ShieldAlert } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { operationsApi } from '@/services/api/operationsApi';

const CHART_COLORS = ['#0284c7', '#4f46e5', '#059669', '#d97706', '#dc2626', '#64748b'];

export function OperationsDashboardPage() {
  const summaryQuery = useQuery({
    queryKey: ['ops', 'summary'],
    queryFn: operationsApi.getSummary,
  });

  const queuesQuery = useQuery({
    queryKey: ['ops', 'queues', 5],
    queryFn: () => operationsApi.getQueues(5),
  });

  if (summaryQuery.isLoading || queuesQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <SkeletonCard rows={5} />
          <SkeletonCard rows={5} />
        </div>
      </div>
    );
  }

  if (summaryQuery.error || !summaryQuery.data) {
    return (
      <ErrorState
        message={summaryQuery.error instanceof Error ? summaryQuery.error.message : 'Unable to load operations summary.'}
        onRetry={() => {
          summaryQuery.refetch();
          queuesQuery.refetch();
        }}
      />
    );
  }

  const summary = summaryQuery.data;
  const sections = queuesQuery.data?.sections || [];
  const findCount = (key: string) => sections.find((s) => s.key === key)?.count || 0;
  const criticalCount = summary.breakdowns.risk_level.find((r) => r.value === 'critical')?.count || 0;

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Open Cases
          </p>
          <p className="mt-2 text-3xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
            <AnimatedNumber value={summary.total_open} />
          </p>
          <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            Total disputed: ${summary.total_disputed_amount.toLocaleString()}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Critical Risk Cases
          </p>
          <p className="mt-2 text-3xl font-bold font-display" style={{ color: 'var(--status-danger)' }}>
            <AnimatedNumber value={criticalCount} />
          </p>
          <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            Prioritized for immediate review
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            SLA Breached
          </p>
          <p className="mt-2 text-3xl font-bold font-display" style={{ color: 'var(--status-warning)' }}>
            <AnimatedNumber value={findCount('sla_breached')} />
          </p>
          <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            Require immediate escalation
          </p>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Pending Approvals
          </p>
          <p className="mt-2 text-3xl font-bold font-display" style={{ color: 'var(--accent)' }}>
            <AnimatedNumber value={findCount('pending_approval')} />
          </p>
          <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            Awaiting team lead decision
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-2xl p-5">
          <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Open Cases by Case Type
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.breakdowns.case_type} layout="vertical" margin={{ left: 16, right: 16 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={150}
                  tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {summary.breakdowns.case_type.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Risk Level & SLA Distribution
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.breakdowns.risk_level}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={45}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {summary.breakdowns.risk_level.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 text-xs">
              {summary.breakdowns.sla.map((item) => (
                <div
                  key={item.value}
                  className="flex items-center justify-between rounded-xl px-3 py-2"
                  style={{ backgroundColor: 'var(--bg-canvas)' }}
                >
                  <span className="flex items-center gap-2 font-medium" style={{ color: 'var(--text-primary)' }}>
                    <Clock className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    SLA: {item.label}
                  </span>
                  <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Priority Queues */}
      <div className="grid gap-6 lg:grid-cols-2">
        {sections.slice(0, 4).map((sec) => (
          <div key={sec.key} className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                  {sec.key === 'sla_breached' ? (
                    <AlertTriangle className="h-4 w-4" style={{ color: 'var(--status-danger)' }} />
                  ) : (
                    <ShieldAlert className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                  )}
                  {sec.title}
                </h3>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {sec.description}
                </p>
              </div>
              <Link
                to={`/ops/queue?key=${sec.key}`}
                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline shrink-0"
                style={{ color: 'var(--accent)' }}
              >
                {sec.count} cases <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {sec.rows.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                No cases currently in this queue.
              </p>
            ) : (
              <div className="space-y-2">
                {sec.rows.map((row) => (
                  <Link
                    key={row.sys_id}
                    to={`/ops/case360/${row.sys_id}`}
                    className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-opacity hover:opacity-90"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold" style={{ color: 'var(--accent)' }}>
                          {row.case_number}
                        </span>
                        <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                          {row.customer_label}
                        </span>
                      </div>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {row.case_type_label} • {row.assigned_team_label}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge value={row.risk_level} label={row.risk_level_label} />
                      <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                        {row.currency} {row.disputed_amount.toLocaleString()}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
