import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, ShieldAlert } from 'lucide-react';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { customerApi } from '@/services/api/customerApi';

export function TransactionsPage() {
  const navigate = useNavigate();
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const accountsQuery = useQuery({
    queryKey: ['customer', 'accounts'],
    queryFn: customerApi.getAccounts,
  });

  const txnsQuery = useQuery({
    queryKey: ['customer', 'transactions', selectedAccount],
    queryFn: () => customerApi.getTransactions(selectedAccount || undefined, 50),
  });

  const filtered = useMemo(() => {
    const rows = txnsQuery.data?.transactions || [];
    return rows.filter((tx) => {
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${tx.merchant_name} ${tx.transaction_reference} ${tx.channel_label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [txnsQuery.data, search, statusFilter]);

  if (txnsQuery.isLoading) {
    return <SkeletonCard rows={6} />;
  }

  if (txnsQuery.error) {
    return (
      <ErrorState
        message={txnsQuery.error instanceof Error ? txnsQuery.error.message : 'Unable to load transactions.'}
        onRetry={() => txnsQuery.refetch()}
      />
    );
  }

  const accounts = accountsQuery.data?.accounts || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Transaction History
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Select any transaction to report unauthorized activity or raise a dispute.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="surface-card rounded-2xl p-4 grid gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search merchant or reference..."
            className="w-full rounded-xl border pl-9 pr-3 py-2 text-xs focus:outline-none"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
          aria-label="Filter by account"
          className="rounded-xl border px-3 py-2 text-xs focus:outline-none"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <option value="">All accounts</option>
          {accounts.map((a) => (
            <option key={a.sys_id} value={a.sys_id}>
              {a.account_type_label} ({a.account_number_masked})
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by transaction status"
          className="rounded-xl border px-3 py-2 text-xs focus:outline-none"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <option value="all">All statuses</option>
          <option value="posted">Posted</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="declined">Declined</option>
          <option value="reversed">Reversed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matching transactions" description="Try adjusting your search or filter criteria." />
      ) : (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-secondary)' }}>
                <tr>
                  <th className="px-4 py-3 font-semibold">Reference</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Merchant</th>
                  <th className="px-4 py-3 font-semibold">Channel / Card</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Amount</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {filtered.map((tx) => (
                  <tr key={tx.sys_id} className="hover:opacity-95">
                    <td className="px-4 py-3 font-mono font-medium" style={{ color: 'var(--text-primary)' }}>
                      {tx.transaction_reference}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                      {tx.transaction_date_display}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {tx.merchant_name || '—'}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {tx.merchant_category || tx.country}
                      </p>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>
                      {tx.channel_label} {tx.card_masked ? `• ${tx.card_masked}` : ''}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={tx.status} label={tx.status_label} />
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                      {tx.currency} {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/portal/submit-dispute', {
                            state: { transactionId: tx.sys_id },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        <ShieldAlert className="h-3 w-3" />
                        Dispute
                      </button>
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
