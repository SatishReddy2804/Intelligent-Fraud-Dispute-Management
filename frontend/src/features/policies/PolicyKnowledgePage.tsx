import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen } from 'lucide-react';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { triageApi } from '@/services/api/triageApi';

export function PolicyKnowledgePage() {
  const [caseType, setCaseType] = useState('unauthorized_transaction');
  const [riskLevel, setRiskLevel] = useState('high');

  const policyQuery = useQuery({
    queryKey: ['triage', 'policy', caseType, riskLevel],
    queryFn: () => triageApi.getPolicy(caseType, riskLevel),
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="surface-card rounded-2xl p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <select
          value={caseType}
          onChange={(e) => setCaseType(e.target.value)}
          aria-label="Case type"
          className="flex-1 rounded-xl border px-3 py-2 text-xs"
          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
        >
          <option value="unauthorized_transaction">Unauthorized Transaction</option>
          <option value="duplicate_charge">Duplicate Charge</option>
          <option value="payment_failure">Payment Failure</option>
          <option value="atm_cash_withdrawal_issue">ATM Cash Withdrawal Issue</option>
          <option value="card_not_received">Card Not Received</option>
          <option value="other">Other</option>
        </select>
        <select
          value={riskLevel}
          onChange={(e) => setRiskLevel(e.target.value)}
          aria-label="Risk level"
          className="rounded-xl border px-3 py-2 text-xs"
          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
        >
          <option value="critical">Critical Risk</option>
          <option value="high">High Risk</option>
          <option value="medium">Medium Risk</option>
          <option value="low">Low Risk</option>
        </select>
      </div>

      {policyQuery.isLoading ? (
        <SkeletonCard rows={4} />
      ) : policyQuery.error ? (
        <ErrorState
          message={policyQuery.error instanceof Error ? policyQuery.error.message : 'Unable to load policy guidance.'}
          onRetry={() => policyQuery.refetch()}
        />
      ) : !policyQuery.data?.found ? (
        <EmptyState
          title="No matching policy record"
          description="No active policy guidance was returned by ServiceNow for this combination."
        />
      ) : (
        <div className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              ServiceNow Policy Guidance
            </h2>
          </div>
          <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
            {policyQuery.data.guidance}
          </p>
        </div>
      )}
    </div>
  );
}
