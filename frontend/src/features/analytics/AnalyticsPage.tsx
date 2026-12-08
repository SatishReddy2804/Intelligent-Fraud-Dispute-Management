import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { operationsApi } from '@/services/api/operationsApi';

const COLORS = ['#0284c7', '#4f46e5', '#059669', '#d97706', '#dc2626', '#64748b'];

export function AnalyticsPage() {
  const summaryQuery = useQuery({
    queryKey: ['ops', 'summary'],
    queryFn: operationsApi.getSummary,
  });

  if (summaryQuery.isLoading) return <SkeletonCard rows={8} />;
  if (summaryQuery.error || !summaryQuery.data) {
    return (
      <ErrorState
        message={summaryQuery.error instanceof Error ? summaryQuery.error.message : 'Unable to load analytics.'}
        onRetry={() => summaryQuery.refetch()}
      />
    );
  }

  const { breakdowns, total_open, total_disputed_amount, generated_at } = summaryQuery.data;

  const charts = [
    { title: 'Cases by Assigned Team', data: breakdowns.assigned_team },
    { title: 'Cases by Priority', data: breakdowns.priority },
    { title: 'Cases by Risk Level', data: breakdowns.risk_level },
    { title: 'Cases by Assignment Group', data: breakdowns.assigned_group },
  ];

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Live ServiceNow Operational Analytics
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Aggregated directly from <span className="font-mono">bfd_console_api/summary</span> • Generated {generated_at}
          </p>
        </div>
        <div className="flex gap-6 text-right">
          <div>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Total Open
            </p>
            <p className="font-mono text-lg font-bold">{total_open}</p>
          </div>
          <div>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Disputed Volume
            </p>
            <p className="font-mono text-lg font-bold">${total_disputed_amount.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {charts.map((chart) => (
          <div key={chart.title} className="surface-card rounded-2xl p-5">
            <h3 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              {chart.title}
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart.data} margin={{ left: 8, right: 16 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface-elevated)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chart.data.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
