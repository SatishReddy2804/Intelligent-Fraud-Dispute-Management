import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CreditCard,
  FilePlus2,
  FolderKanban,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { customerApi } from '@/services/api/customerApi';
import { useAuth } from '@/services/auth/AuthProvider';

export function CustomerDashboardPage() {
  const { user } = useAuth();

  const accountsQuery = useQuery({
    queryKey: ['customer', 'accounts'],
    queryFn: customerApi.getAccounts,
  });

  const casesQuery = useQuery({
    queryKey: ['customer', 'cases'],
    queryFn: customerApi.getCases,
  });

  const txnsQuery = useQuery({
    queryKey: ['customer', 'transactions', 'recent'],
    queryFn: () => customerApi.getTransactions(undefined, 6),
  });

  const isLoading = accountsQuery.isLoading || casesQuery.isLoading || txnsQuery.isLoading;
  const error = accountsQuery.error || casesQuery.error || txnsQuery.error;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
          <SkeletonCard rows={2} />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : 'Could not load your banking dashboard.'}
        onRetry={() => {
          accountsQuery.refetch();
          casesQuery.refetch();
          txnsQuery.refetch();
        }}
      />
    );
  }

  const accounts = accountsQuery.data?.accounts || [];
  const cases = casesQuery.data?.cases || [];
  const transactions = txnsQuery.data?.transactions || [];

  const openCases = cases.filter((c) => !['resolved', 'closed'].includes(c.case_status));
  const resolvedCases = cases.filter((c) => ['resolved', 'closed'].includes(c.case_status));
  const pendingCustomer = cases.filter((c) => c.case_status === 'pending_customer_information');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="surface-card rounded-2xl p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--status-success)' }}>
            <ShieldCheck className="h-4 w-4" />
            Protected Banking Session • {accountsQuery.data?.customer.customer_number || user?.username}
          </div>
          <h1 className="mt-1 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Welcome back, {accountsQuery.data?.customer.full_name || user?.displayName}
          </h1>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Monitor your accounts, review recent card & payment activity, and track open disputes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/portal/report-fraud"
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-95"
            style={{ backgroundColor: 'var(--status-danger)', color: '#ffffff' }}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Report Fraud
          </Link>
          <Link
            to="/portal/submit-dispute"
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-95"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Raise Dispute
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Disputes', value: cases.length, sub: 'All submitted cases' },
          { label: 'Open Cases', value: openCases.length, sub: 'Active investigations' },
          { label: 'Pending Your Info', value: pendingCustomer.length, sub: 'Awaiting your reply' },
          { label: 'Resolved Cases', value: resolvedCases.length, sub: 'Completed outcomes' },
        ].map((kpi) => (
          <div key={kpi.label} className="surface-card rounded-2xl p-5">
            <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {kpi.label}
            </p>
            <p className="mt-2 text-3xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
              <AnimatedNumber value={kpi.value} />
            </p>
            <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {kpi.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Accounts Overview */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
            <Wallet className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            Your Accounts
          </h2>
          <Link to="/portal/transactions" className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
            Explore all transactions →
          </Link>
        </div>
        {accounts.length === 0 ? (
          <EmptyState title="No accounts found" description="No bank accounts are linked to your customer profile." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((acc) => (
              <div key={acc.sys_id} className="surface-card rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {acc.account_type_label || acc.account_type}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {acc.account_number_masked}
                    </p>
                  </div>
                  <StatusBadge value={acc.account_status} label={acc.account_status_label} />
                </div>
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Available Balance
                    </p>
                    <p className="text-xl font-bold font-display" style={{ color: 'var(--text-primary)' }}>
                      {acc.currency} {acc.available_balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  {acc.fraud_hold_flag && <StatusBadge value="critical" label="Fraud Hold" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Cases & Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <FolderKanban className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Recent Cases
            </h2>
            <Link to="/portal/cases" className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
              View all
            </Link>
          </div>
          {cases.length === 0 ? (
            <EmptyState
              title="No disputes submitted"
              description="If you spot an unfamiliar or failed transaction, you can report it anytime."
            />
          ) : (
            <div className="space-y-3">
              {cases.slice(0, 4).map((c) => (
                <Link
                  key={c.sys_id}
                  to={`/portal/cases/${c.sys_id}`}
                  className="block rounded-xl border p-3.5 transition-colors hover:opacity-95"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      {c.case_number}
                    </span>
                    <StatusBadge value={c.case_status} label={c.case_status_label} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {c.case_type_label}
                    </span>
                    <span className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {c.currency} {c.disputed_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {c.latest_update && (
                    <p className="mt-1.5 truncate text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      Latest: {c.latest_update.message}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <CreditCard className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Recent Transactions
            </h2>
            <Link
              to="/portal/transactions"
              className="text-xs font-semibold hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              View all
            </Link>
          </div>
          {transactions.length === 0 ? (
            <EmptyState title="No recent transactions" description="No transactions were found for your accounts." />
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {transactions.map((tx) => (
                <div key={tx.sys_id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {tx.merchant_name || tx.transaction_type_label}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {tx.transaction_date_display} • {tx.channel_label} {tx.card_masked ? `• ${tx.card_masked}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="font-mono text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        {tx.currency} {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                      <StatusBadge value={tx.status} label={tx.status_label} />
                    </div>
                    <Link
                      to="/portal/submit-dispute"
                      state={{ transactionId: tx.sys_id }}
                      title="Dispute this transaction"
                      className="rounded-lg border p-1.5 transition-colors hover:opacity-80"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
