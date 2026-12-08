import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Search } from 'lucide-react';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { customerApi } from '@/services/api/customerApi';

export function MyCasesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const casesQuery = useQuery({
    queryKey: ['customer', 'cases'],
    queryFn: customerApi.getCases,
  });

  const filtered = useMemo(() => {
    const cases = casesQuery.data?.cases || [];
    return cases.filter((c) => {
      if (statusFilter === 'open' && ['resolved', 'closed'].includes(c.case_status)) return false;
      if (statusFilter === 'resolved' && !['resolved', 'closed'].includes(c.case_status)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!`${c.case_number} ${c.case_type_label} ${c.customer_statement}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [casesQuery.data, search, statusFilter]);

  if (casesQuery.isLoading) return <SkeletonCard rows={6} />;
  if (casesQuery.error) {
    return (
      <ErrorState
        message={casesQuery.error instanceof Error ? casesQuery.error.message : 'Unable to load your cases.'}
        onRetry={() => casesQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            My Cases
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Track investigation progress, upload evidence, and reply to specialist requests.
          </p>
        </div>
        <Link
          to="/portal/submit-dispute"
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
        >
          New Dispute
        </Link>
      </div>

      <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by case number or description..."
            className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs focus:outline-none"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border px-3 py-2 text-xs"
          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
        >
          <option value="all">All cases</option>
          <option value="open">Open cases</option>
          <option value="resolved">Resolved & closed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No cases found" description="No disputes matched your current filters." />
      ) : (
        <div className="grid gap-4">
          {filtered.map((c) => (
            <Link
              key={c.sys_id}
              to={`/portal/cases/${c.sys_id}`}
              className="surface-card rounded-2xl p-5 transition-all hover:opacity-95 block"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold" style={{ color: 'var(--accent)' }}>
                    {c.case_number}
                  </span>
                  <StatusBadge value={c.case_status} label={c.case_status_label} />
                  <StatusBadge value={c.urgency} label={c.urgency_label} />
                </div>
                <span className="font-mono text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {c.currency} {c.disputed_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {c.case_type_label} • {c.assigned_team_label}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold" style={{ color: 'var(--accent)' }}>
                  View Timeline <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>

              <p className="mt-2 line-clamp-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                {c.customer_statement}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
