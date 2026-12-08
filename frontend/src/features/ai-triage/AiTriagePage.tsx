import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Loader2, ShieldAlert, Sparkles } from 'lucide-react';
import { ErrorState } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { triageApi } from '@/services/api/triageApi';
import { AiAssessment } from '@/types/api';

export function AiTriagePage() {
  const [statement, setStatement] = useState('');
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [caseType, setCaseType] = useState('');
  const [result, setResult] = useState<AiAssessment | null>(null);

  const assessMutation = useMutation({
    mutationFn: () =>
      triageApi.assess({
        statement: statement.trim(),
        ...(amount ? { amount: Number(amount) } : {}),
        ...(merchant ? { merchant: merchant.trim() } : {}),
        ...(caseType ? { case_type: caseType } : {}),
      }),
    onSuccess: (data) => setResult(data),
  });

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" style={{ color: 'var(--accent)' }} />
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            AI Triage & Assessment Workbench (Dry-Run)
          </h2>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Test free-text customer statements against ServiceNow&apos;s <span className="font-mono">bfd_TriageAgent</span>{' '}
          and <span className="font-mono">bfd_TriageEngine</span> without creating a record.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (statement.trim().length >= 10) assessMutation.mutate();
          }}
          className="space-y-4 text-xs"
        >
          <textarea
            rows={4}
            required
            minLength={10}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Paste or type a customer dispute statement (min 10 chars)..."
            className="w-full rounded-xl border p-3"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (optional)"
              className="rounded-xl border px-3 py-2"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
            />
            <input
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="Merchant (optional)"
              className="rounded-xl border px-3 py-2"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
            />
            <select
              value={caseType}
              onChange={(e) => setCaseType(e.target.value)}
              className="rounded-xl border px-3 py-2"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
            >
              <option value="">Infer case type from text</option>
              <option value="unauthorized_transaction">Unauthorized transaction</option>
              <option value="duplicate_charge">Duplicate charge</option>
              <option value="payment_failure">Payment failure</option>
              <option value="atm_cash_withdrawal_issue">ATM cash withdrawal issue</option>
              <option value="card_not_received">Card not received</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={assessMutation.isPending || statement.trim().length < 10}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-semibold disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
          >
            {assessMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Run AI Assessment
          </button>
        </form>
      </div>

      {assessMutation.error && (
        <ErrorState
          message={assessMutation.error instanceof Error ? assessMutation.error.message : 'AI assessment failed.'}
        />
      )}

      {result && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                1. AI Findings
              </h3>
              <StatusBadge value={result.risk_level} label={`Risk: ${result.risk_level} (${result.risk_score}/100)`} />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Intent</span>
                <p className="font-semibold">{result.intent}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Priority / Urgency</span>
                <p className="font-semibold">
                  {result.priority.toUpperCase()} • {result.urgency}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Recommended Team</span>
                <p className="font-semibold">{result.recommended_team.replace(/_/g, ' ')}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Confidence</span>
                <p className="font-semibold">
                  {result.confidence}% ({result.confidence_label})
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {result.explanation}
            </p>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <ShieldAlert className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              2. Containment & Recommended Tasks
            </h3>
            <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--accent-soft)' }}>
              <p className="font-bold" style={{ color: 'var(--accent)' }}>
                {result.immediate_containment_action.label}
              </p>
              <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
                {result.immediate_containment_action.why}
              </p>
            </div>
            {result.risk_factors.length > 0 && (
              <div>
                <p className="font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                  Risk Indicators
                </p>
                <ul className="list-disc pl-5 space-y-1" style={{ color: 'var(--text-secondary)' }}>
                  {result.risk_factors.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            {result.policy_guidance && (
              <div>
                <p className="font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                  Policy Guidance
                </p>
                <p style={{ color: 'var(--text-secondary)' }}>{result.policy_guidance}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
