import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, Search } from 'lucide-react';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { operationsApi } from '@/services/api/operationsApi';
import { OperationsCaseRow } from '@/types/api';

const QUEUE_TABS = [
  { key: 'all', label: 'All Queues' },
  { key: 'high_value_or_critical', label: 'High Value / Critical' },
  { key: 'sla_breached', label: 'SLA Breached' },
  { key: 'pending_approval', label: 'Pending Approval' },
  { key: 'pending_customer_information', label: 'Pending Customer' },
  { key: 'duplicate_recurring', label: 'Duplicates & Recurring' },
];

export function CaseQueuePage({ defaultFilter }: { defaultFilter?: 'fraud' | 'disputes' | 'sla' | 'approvals' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialKey =
    defaultFilter === 'sla'
      ? 'sla_breached'
      : defaultFilter === 'approvals'
        ? 'pending_approval'
        : searchParams.get('key') || 'all';

  const [queueKey, setQueueKey] = useState(initialKey);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');

  const queuesQuery = useQuery({
    queryKey: ['ops', 'queues', 100],
    queryFn: () => operationsApi.getQueues(100),
  });

  const rows = useMemo(() => {
    const sections = queuesQuery.data?.sections || [];
    const seen = new Map<string, OperationsCaseRow>();

    const targetSections = queueKey === 'all' ? sections : sections.filter((s) => s.key === queueKey);
    for (const sec of targetSections) {
      for (const row of sec.rows) {
        seen.set(row.sys_id, row);
      }
    }

    return Array.from(seen.values()).filter((r) => {
      if (defaultFilter === 'fraud' && r.case_type !== 'unauthorized_transaction' && r.assigned_team !== 'fraud_operations') {
        return false;
      }
      if (defaultFilter === 'disputes' && r.case_type === 'unauthorized_transaction') {
        return false;
      }
      if (riskFilter !== 'all' && r.risk_level !== riskFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${r.case_number} ${r.customer_label} ${r.case_type_label} ${r.assigned_team_label} ${r.assigned_agent_label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [queuesQuery.data, queueKey, defaultFilter, riskFilter, search]);

  const exportCsv = () => {
    const headers = ['Case Number', 'Customer', 'Type', 'Amount', 'Risk', 'Priority', 'Team', 'Status', 'SLA'];
    const lines = [
      headers.join(','),
      ...rows.map((r) =>
        [
          r.case_number,
          `"${(r.customer_label || '').replace(/"/g, '""')}"`,
          `"${r.case_type_label}"`,
          r.disputed_amount,
          r.risk_level_label,
          r.priority_label,
          `"${r.assigned_team_label}"`,
          `"${r.case_status_label}"`,
          r.sla_status,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safetrace-queue-${queueKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (queuesQuery.isLoading) return <SkeletonCard rows={8} />;
  if (queuesQuery.error) {
    return (
      <ErrorState
        message={queuesQuery.error instanceof Error ? queuesQuery.error.message : 'Unable to load case queues.'}
        onRetry={() => queuesQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Queue Tabs */}
      {!defaultFilter && (
        <div className="flex flex-wrap gap-2">
          {QUEUE_TABS.map((tab) => {
            const active = queueKey === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setQueueKey(tab.key);
                  setSearchParams(tab.key === 'all' ? {} : { key: tab.key });
                }}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                  color: active ? 'var(--accent-foreground)' : 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-1 gap-3 flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case number, customer, team, agent..."
              className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs focus:outline-none"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            />
          </div>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            aria-label="Filter by risk level"
            className="rounded-xl border px-3 py-2 text-xs"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          >
            <option value="all">All risk levels</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={rows.length === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV ({rows.length})
        </button>
      </div>

      {/* Table */}
      {rows.length === 0 ? (
        <EmptyState title="No cases in queue" description="No ServiceNow cases matched your selected queue and filters." />
      ) : (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-secondary)' }}>
                <tr>
                  <th className="px-4 py-3 font-semibold">Case</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold text-right">Amount</th>
                  <th className="px-4 py-3 font-semibold">Risk</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Team / Agent</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {rows.map((r) => (
                  <tr key={r.sys_id} className="hover:opacity-90">
                    <td className="px-4 py-3 font-mono font-bold">
                      <Link to={`/ops/case360/${r.sys_id}`} className="hover:underline" style={{ color: 'var(--accent)' }}>
                        {r.case_number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {r.customer_label || '—'}
                      </p>
                      <p className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                        {r.account_number_masked}
                      </p>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--text-primary)' }}>
                      {r.case_type_label}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                      {r.currency} {r.disputed_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={r.risk_level} label={`${r.risk_level_label} (${r.risk_score})`} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={r.priority} label={r.priority_label} />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {r.assigned_team_label}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {r.assigned_agent_label || 'Unassigned'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={r.case_status} label={r.case_status_label} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={r.sla_status} label={r.sla_status.replace('_', ' ')} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
