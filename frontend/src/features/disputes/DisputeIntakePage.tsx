import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { customerApi, CreateCaseInput } from '@/services/api/customerApi';
import { TriagePreviewResponse } from '@/types/api';

const CATEGORIES: { id: CreateCaseInput['case_type']; label: string; desc: string }[] = [
  { id: 'unauthorized_transaction', label: 'Unauthorized Transaction', desc: 'A charge or transfer you did not authorize.' },
  { id: 'duplicate_charge', label: 'Duplicate Transaction', desc: 'Charged more than once for the same purchase.' },
  { id: 'atm_cash_withdrawal_issue', label: 'ATM Cash Withdrawal Failure', desc: 'Cash not dispensed or incorrect amount debited.' },
  { id: 'payment_failure', label: 'Card / UPI Payment Failure', desc: 'Payment failed at merchant but account was debited.' },
  { id: 'card_not_received', label: 'Card Not Received', desc: 'New or replacement card has not arrived.' },
  { id: 'other', label: 'Other Transaction Problem', desc: 'Incorrect amount or other billing issue.' },
];

export function DisputeIntakePage({ defaultMode }: { defaultMode: 'fraud' | 'dispute' }) {
  const location = useLocation();
  const queryClient = useQueryClient();
  const preselectedTxnId = (location.state as { transactionId?: string } | null)?.transactionId || '';

  const [step, setStep] = useState(1);
  const [accountId, setAccountId] = useState('');
  const [transactionId, setTransactionId] = useState(preselectedTxnId);
  const [caseType, setCaseType] = useState<CreateCaseInput['case_type']>(
    defaultMode === 'fraud' ? 'unauthorized_transaction' : 'duplicate_charge'
  );
  const [statement, setStatement] = useState('');
  const [incidentDateTime, setIncidentDateTime] = useState(() => new Date().toISOString().slice(0, 16));
  const [disputedAmount, setDisputedAmount] = useState('');
  const [preferredContact, setPreferredContact] = useState<CreateCaseInput['preferred_contact_method']>('mobile_banking');
  const [preview, setPreview] = useState<TriagePreviewResponse | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedCase, setSubmittedCase] = useState<{
    sys_id: string;
    case_number: string;
    assigned_team_label: string;
    expected_resolution_display: string;
    duplicate: { is_duplicate: boolean; of_case_number: string };
  } | null>(null);

  const accountsQuery = useQuery({
    queryKey: ['customer', 'accounts'],
    queryFn: customerApi.getAccounts,
  });

  const txnsQuery = useQuery({
    queryKey: ['customer', 'transactions', accountId],
    queryFn: () => customerApi.getTransactions(accountId || undefined, 50),
  });

  useEffect(() => {
    const accs = accountsQuery.data?.accounts || [];
    if (!accountId && accs.length > 0) {
      setAccountId(accs[0].sys_id);
    }
  }, [accountsQuery.data, accountId]);

  useEffect(() => {
    if (transactionId && txnsQuery.data?.transactions) {
      const match = txnsQuery.data.transactions.find((t) => t.sys_id === transactionId);
      if (match) {
        setDisputedAmount(String(match.amount));
        if (match.transaction_date_time) {
          setIncidentDateTime(match.transaction_date_time.replace(' ', 'T').slice(0, 16));
        }
      }
    }
  }, [transactionId, txnsQuery.data]);

  const previewMutation = useMutation({
    mutationFn: customerApi.triagePreview,
    onSuccess: (data) => {
      setPreview(data);
      setStep(4);
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : 'Could not run triage preview.');
    },
  });

  const submitMutation = useMutation({
    mutationFn: customerApi.createCase,
    onSuccess: (data) => {
      setSubmittedCase(data);
      queryClient.invalidateQueries({ queryKey: ['customer', 'cases'] });
    },
    onError: (err) => {
      setFormError(err instanceof Error ? err.message : 'Failed to submit case.');
    },
  });

  if (accountsQuery.isLoading) return <SkeletonCard rows={5} />;
  if (accountsQuery.error) {
    return (
      <ErrorState
        message={accountsQuery.error instanceof Error ? accountsQuery.error.message : 'Could not load accounts.'}
        onRetry={() => accountsQuery.refetch()}
      />
    );
  }

  const buildPayload = (): CreateCaseInput => ({
    account: accountId,
    ...(transactionId ? { transaction: transactionId } : {}),
    case_type: caseType,
    customer_statement: statement.trim(),
    incident_date_time: incidentDateTime,
    ...(disputedAmount ? { disputed_amount: Number(disputedAmount) } : {}),
    preferred_contact_method: preferredContact,
  });

  const handleRunPreview = () => {
    setFormError(null);
    if (!accountId) return setFormError('Please select an account.');
    if (statement.trim().replace(/\s/g, '').length < 10) {
      return setFormError('Please describe what happened in at least 10 characters.');
    }
    previewMutation.mutate(buildPayload());
  };

  if (submittedCase) {
    return (
      <div className="mx-auto max-w-2xl surface-elevated rounded-2xl p-8 text-center space-y-5">
        <div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}
        >
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <div>
          <p className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            Case {submittedCase.case_number} Logged in ServiceNow
          </p>
          <h1 className="mt-1 text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Your report has been received
          </h1>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Routed to <strong>{submittedCase.assigned_team_label || 'Operations'}</strong>
            {submittedCase.expected_resolution_display
              ? ` • Target resolution: ${submittedCase.expected_resolution_display}`
              : ''}
            .
          </p>
        </div>

        {submittedCase.duplicate?.is_duplicate && (
          <div
            className="rounded-xl border p-3 text-left text-xs"
            style={{ backgroundColor: 'var(--status-warning-bg)', borderColor: 'var(--status-warning)' }}
          >
            <strong>Duplicate notice:</strong> This report was linked to your existing case{' '}
            <span className="font-mono font-bold">{submittedCase.duplicate.of_case_number}</span> to avoid duplicate
            investigation.
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to={`/portal/cases/${submittedCase.sys_id}`}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
          >
            Track Case & Upload Evidence
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/portal"
            className="surface-card rounded-xl px-5 py-2.5 text-xs font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const accounts = accountsQuery.data?.accounts || [];
  const transactions = txnsQuery.data?.transactions || [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            {defaultMode === 'fraud' && <ShieldAlert className="h-5 w-5" style={{ color: 'var(--status-danger)' }} />}
            <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {defaultMode === 'fraud' ? 'Report Suspicious Activity' : 'Submit a Transaction Dispute'}
            </h1>
          </div>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Step {step} of 4 • Guided ServiceNow intake with automated triage preview
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {['1. Account', '2. Transaction', '3. Incident', '4. Review'].map((label, idx) => {
          const active = step >= idx + 1;
          return (
            <div
              key={label}
              className="rounded-lg px-3 py-2 text-center text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface-muted)',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              {label}
            </div>
          );
        })}
      </div>

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border p-3.5 text-xs"
          style={{ backgroundColor: 'var(--status-danger-bg)', borderColor: 'var(--status-danger)' }}
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--status-danger)' }} />
          <span>{formError}</span>
        </div>
      )}

      <div className="surface-card rounded-2xl p-6 space-y-5">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Select the affected bank account
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {accounts.map((acc) => {
                const selected = accountId === acc.sys_id;
                return (
                  <button
                    key={acc.sys_id}
                    type="button"
                    onClick={() => setAccountId(acc.sys_id)}
                    className="rounded-xl border p-4 text-left transition-all cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border-subtle)',
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    }}
                  >
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                      {acc.account_type_label}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                      {acc.account_number_masked}
                    </p>
                    <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      Balance: {acc.currency} {acc.available_balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={!accountId}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                Continue <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Identify the transaction (optional for missing card)
            </h2>
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              <button
                type="button"
                onClick={() => setTransactionId('')}
                className="w-full rounded-xl border p-3 text-left text-xs cursor-pointer"
                style={{
                  borderColor: transactionId === '' ? 'var(--accent)' : 'var(--border-subtle)',
                  backgroundColor: transactionId === '' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                }}
              >
                No specific transaction (e.g. card not received or general issue)
              </button>
              {transactions.map((tx) => {
                const selected = transactionId === tx.sys_id;
                return (
                  <button
                    key={tx.sys_id}
                    type="button"
                    onClick={() => setTransactionId(tx.sys_id)}
                    className="w-full rounded-xl border p-3 text-left flex items-center justify-between cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border-subtle)',
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    }}
                  >
                    <div>
                      <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {tx.merchant_name || tx.transaction_type_label}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {tx.transaction_reference} • {tx.transaction_date_display}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {tx.currency} {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                Continue <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Describe the problem
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {CATEGORIES.map((cat) => {
                const selected = caseType === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCaseType(cat.id)}
                    className="rounded-xl border p-3 text-left cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border-subtle)',
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    }}
                  >
                    <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {cat.label}
                    </p>
                    <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {cat.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Incident Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={incidentDateTime}
                  onChange={(e) => setIncidentDateTime(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Disputed Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={disputedAmount}
                  onChange={(e) => setDisputedAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Preferred Contact
                </label>
                <select
                  value={preferredContact}
                  onChange={(e) => setPreferredContact(e.target.value as CreateCaseInput['preferred_contact_method'])}
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                >
                  <option value="mobile_banking">Mobile banking app</option>
                  <option value="online_banking">Online banking</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="branch">Branch</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                What happened? (minimum 10 characters)
              </label>
              <textarea
                rows={4}
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                placeholder="Explain the unauthorized charge, duplicate debit, or payment failure..."
                className="w-full rounded-xl border p-3 text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
              />
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <button
                type="button"
                onClick={handleRunPreview}
                disabled={previewMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                {previewMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Running AI Assessment...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    Preview Assessment & Review
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {step === 4 && preview && (
          <div className="space-y-5">
            <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--accent-soft)' }}>
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent)' }}>
                <Sparkles className="h-4 w-4" />
                SafeTrace Triage Preview
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Priority Assessment</span>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                    {preview.urgency_label}
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Assigned Team</span>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                    {preview.team_label}
                  </p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Target Resolution</span>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>
                    {preview.expected_resolution_display || 'Calculated on submission'}
                  </p>
                </div>
              </div>
              {preview.next_steps.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs list-disc pl-4" style={{ color: 'var(--text-secondary)' }}>
                  {preview.next_steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Edit Details
              </button>
              <button
                type="button"
                onClick={() => submitMutation.mutate(buildPayload())}
                disabled={submitMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Submitting to ServiceNow...
                  </>
                ) : (
                  'Confirm & Submit Case'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
