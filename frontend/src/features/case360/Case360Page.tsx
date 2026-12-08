import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  BookOpen,
  CheckSquare,
  Copy,
  CreditCard,
  Loader2,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import { EmptyState, ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { operationsApi } from '@/services/api/operationsApi';
import { triageApi } from '@/services/api/triageApi';

export function Case360Page() {
  const { caseId = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [lookupId, setLookupId] = useState('');

  const [overrideOpen, setOverrideOpen] = useState(false);
  const [overrideTeam, setOverrideTeam] = useState('');
  const [overridePriority, setOverridePriority] = useState('');
  const [overrideRisk, setOverrideRisk] = useState('');
  const [overrideCardAction, setOverrideCardAction] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideMsg, setOverrideMsg] = useState<string | null>(null);

  const case360Query = useQuery({
    queryKey: ['ops', 'case360', caseId],
    queryFn: () => operationsApi.getCase360(caseId),
    enabled: Boolean(caseId),
  });

  const explainQuery = useQuery({
    queryKey: ['triage', 'explain', caseId],
    queryFn: () => triageApi.explain(caseId),
    enabled: Boolean(caseId),
  });

  const overrideMutation = useMutation({
    mutationFn: () => {
      const overrides: Record<string, string> = {};
      if (overrideTeam) overrides.assigned_team = overrideTeam;
      if (overridePriority) overrides.priority = overridePriority;
      if (overrideRisk) overrides.risk_level = overrideRisk;
      if (overrideCardAction) overrides.card_action = overrideCardAction;
      return triageApi.override({ case_id: caseId, reason: overrideReason.trim(), overrides });
    },
    onSuccess: (res) => {
      setOverrideMsg(`Audit trail updated by ${res.overridden_by} (${res.applied.length} change(s) applied).`);
      setOverrideOpen(false);
      setOverrideReason('');
      queryClient.invalidateQueries({ queryKey: ['ops', 'case360', caseId] });
      queryClient.invalidateQueries({ queryKey: ['triage', 'explain', caseId] });
    },
    onError: (err) => {
      setOverrideMsg(err instanceof Error ? err.message : 'Override failed.');
    },
  });

  if (!caseId) {
    return (
      <div className="mx-auto max-w-xl surface-card rounded-2xl p-8 text-center space-y-4">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
          Open Case 360 Workspace
        </h2>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Select a case from the Case Queue or enter a ServiceNow case sys_id below.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (lookupId.trim()) navigate(`/ops/case360/${encodeURIComponent(lookupId.trim())}`);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Enter ServiceNow case sys_id..."
            className="flex-1 rounded-xl border px-3.5 py-2 text-xs font-mono"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
          />
          <button
            type="submit"
            className="rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
          >
            Inspect
          </button>
        </form>
        <Link to="/ops/queue" className="inline-block text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
          Browse Case Queue →
        </Link>
      </div>
    );
  }

  if (case360Query.isLoading) return <SkeletonCard rows={10} />;
  if (case360Query.error || !case360Query.data) {
    return (
      <ErrorState
        message={case360Query.error instanceof Error ? case360Query.error.message : 'Case 360 could not be loaded.'}
        onRetry={() => case360Query.refetch()}
      />
    );
  }

  const { case: c, customer360, transaction360, duplicatePanel, tasks, communications } = case360Query.data;
  const explain = explainQuery.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-lg font-bold" style={{ color: 'var(--accent)' }}>
                {c.case_number}
              </span>
              <StatusBadge value={c.case_status} label={c.case_status_label} />
              <StatusBadge value={c.risk_level} label={`Risk: ${c.risk_level_label} (${c.risk_score})`} />
              <StatusBadge value={c.priority} label={c.priority_label} />
              <StatusBadge value={c.sla_status} label={`SLA: ${c.sla_status.replace('_', ' ')}`} />
            </div>
            <h1 className="mt-2 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {c.case_type_label}
            </h1>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Team: <strong>{c.assigned_team_label}</strong> • Agent: <strong>{c.assigned_agent_label || 'Unassigned'}</strong> •
              Channel: {c.intake_channel_label}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Disputed Amount
            </p>
            <p className="font-mono text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {c.currency} {c.disputed_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
            {c.expected_resolution_display && (
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                SLA Due: {c.expected_resolution_display}
              </p>
            )}
          </div>
        </div>
      </div>

      {overrideMsg && (
        <div className="rounded-xl border p-3.5 text-xs" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
          {overrideMsg}
        </div>
      )}

      {/* Main Two-Column Investigation Workspace */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Statement */}
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Customer Statement
            </h2>
            <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
              {c.customer_statement || 'No statement recorded.'}
            </p>
          </div>

          {/* Explainable AI Triage */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Sparkles className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                AI Triage & Explainability (Advisory Only)
              </h2>
              {explain && (
                <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  Confidence: {explain.confidence}% ({explain.confidence_label})
                </span>
              )}
            </div>

            {explainQuery.isLoading ? (
              <SkeletonCard rows={3} />
            ) : explain ? (
              <div className="space-y-3 text-xs">
                <p className="leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {explain.explanation}
                </p>
                {explain.risk_factors.length > 0 && (
                  <div>
                    <p className="font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                      Risk Indicators
                    </p>
                    <ul className="list-disc pl-5 space-y-1" style={{ color: 'var(--text-secondary)' }}>
                      {explain.risk_factors.map((rf, idx) => (
                        <li key={idx}>{rf}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {c.ai_recommendation || 'AI explanation unavailable for this record.'}
              </p>
            )}
          </div>

          {/* Transaction 360 */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <CreditCard className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Transaction 360
            </h2>
            {!transaction360.available || !transaction360.transaction ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {transaction360.message}
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="grid gap-3 sm:grid-cols-3 rounded-xl p-3.5" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Reference</span>
                    <p className="font-mono font-bold">{transaction360.transaction.transaction_reference}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Merchant</span>
                    <p className="font-semibold">{transaction360.transaction.merchant_name}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Channel / Card</span>
                    <p>
                      {transaction360.transaction.channel_label} • •••• {transaction360.transaction.card_last_four || '—'}
                    </p>
                  </div>
                </div>
                {transaction360.related_transactions.length > 0 && (
                  <div>
                    <p className="font-semibold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                      Related Transactions ({transaction360.related_transactions.length})
                    </p>
                    <div className="space-y-1.5">
                      {transaction360.related_transactions.slice(0, 5).map((rt) => (
                        <div
                          key={rt.sys_id}
                          className="flex items-center justify-between rounded-lg px-3 py-2"
                          style={{ backgroundColor: 'var(--bg-canvas)' }}
                        >
                          <span>
                            {rt.merchant_name} ({rt.match_reason})
                          </span>
                          <span className="font-mono font-semibold">
                            {rt.currency} {rt.amount.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Investigation Tasks */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <CheckSquare className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Investigation Tasks ({tasks.length})
            </h2>
            {tasks.length === 0 ? (
              <EmptyState title="No tasks generated" description="No investigation tasks are currently attached to this case." />
            ) : (
              <div className="space-y-2 text-xs">
                {tasks.map((t) => (
                  <div
                    key={t.sys_id}
                    className="flex items-center justify-between rounded-xl border p-3"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <div>
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        <span className="font-mono mr-2" style={{ color: 'var(--accent)' }}>
                          {t.number}
                        </span>
                        {t.task_type_label}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {t.assigned_group_label} {t.assigned_agent_label ? `• ${t.assigned_agent_label}` : ''}
                      </p>
                    </div>
                    <StatusBadge value={t.status} label={t.status_label} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Communications */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <MessageSquare className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Customer Communications ({communications.length})
            </h2>
            {communications.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                No communications logged on this case.
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {communications.map((cm) => (
                  <div
                    key={cm.sys_id}
                    className="rounded-xl border p-3"
                    style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{cm.subject}</span>
                      <StatusBadge value={cm.direction} label={`${cm.direction_label} • ${cm.channel_label}`} />
                    </div>
                    <p className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {cm.sent_at_display} • {cm.delivery_status_label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Context Column */}
        <div className="space-y-6">
          {/* Human Override Control */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <ShieldAlert className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Human Review & Override
            </h2>
            <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              AI recommendations are advisory only. Authorized staff can override team, priority, risk, or card action
              with an audit-logged rationale.
            </p>
            <button
              type="button"
              onClick={() => setOverrideOpen((v) => !v)}
              className="w-full rounded-xl py-2 text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
            >
              {overrideOpen ? 'Cancel Override' : 'Override AI Recommendation'}
            </button>

            {overrideOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  overrideMutation.mutate();
                }}
                className="space-y-2.5 pt-2 border-t text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <select
                  value={overrideTeam}
                  onChange={(e) => setOverrideTeam(e.target.value)}
                  className="w-full rounded-lg border px-2.5 py-1.5"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                >
                  <option value="">Keep assigned team</option>
                  <option value="fraud_operations">Fraud Operations</option>
                  <option value="cards_operations">Cards Operations</option>
                  <option value="banking_operations">Banking Operations</option>
                </select>
                <select
                  value={overridePriority}
                  onChange={(e) => setOverridePriority(e.target.value)}
                  className="w-full rounded-lg border px-2.5 py-1.5"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                >
                  <option value="">Keep priority</option>
                  <option value="p1">P1 - Critical</option>
                  <option value="p2">P2 - High</option>
                  <option value="p3">P3 - Moderate</option>
                  <option value="p4">P4 - Low</option>
                </select>
                <select
                  value={overrideRisk}
                  onChange={(e) => setOverrideRisk(e.target.value)}
                  className="w-full rounded-lg border px-2.5 py-1.5"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                >
                  <option value="">Keep risk level</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <select
                  value={overrideCardAction}
                  onChange={(e) => setOverrideCardAction(e.target.value)}
                  className="w-full rounded-lg border px-2.5 py-1.5"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                >
                  <option value="">Keep card action</option>
                  <option value="none">None</option>
                  <option value="temporary_block">Temporary block</option>
                  <option value="permanent_block">Permanent block</option>
                  <option value="replacement_issued">Replacement issued</option>
                </select>
                <textarea
                  rows={2}
                  required
                  minLength={3}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Audit reason (required)..."
                  className="w-full rounded-lg border p-2"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                />
                <button
                  type="submit"
                  disabled={overrideMutation.isPending || overrideReason.trim().length < 3}
                  className="w-full rounded-lg py-2 font-semibold disabled:opacity-50 cursor-pointer"
                  style={{ backgroundColor: 'var(--status-warning)', color: '#ffffff' }}
                >
                  {overrideMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mx-auto" />
                  ) : (
                    'Apply Audit-Logged Override'
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Customer 360 */}
          <div className="surface-card rounded-2xl p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <User className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Customer 360
            </h2>
            {!customer360.available || !customer360.profile ? (
              <p style={{ color: 'var(--text-muted)' }}>{customer360.message}</p>
            ) : (
              <div className="space-y-2.5">
                <div>
                  <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                    {customer360.profile.full_name}
                  </p>
                  <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {customer360.profile.customer_number} • {customer360.profile.email}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge value={customer360.profile.kyc_status} label={`KYC: ${customer360.profile.kyc_status_label}`} />
                  <StatusBadge value={customer360.profile.risk_tier} label={`Tier: ${customer360.profile.risk_tier_label}`} />
                </div>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Open cases: <strong>{customer360.open_case_count}</strong> • Accounts:{' '}
                  <strong>{customer360.accounts.length}</strong>
                </p>
              </div>
            )}
          </div>

          {/* Duplicate Detection */}
          <div className="surface-card rounded-2xl p-5 space-y-2.5 text-xs">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <Copy className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Duplicate Detection
            </h2>
            {duplicatePanel.is_duplicate ? (
              <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--status-warning-bg)' }}>
                <p className="font-bold flex items-center gap-1.5" style={{ color: 'var(--status-warning)' }}>
                  <AlertTriangle className="h-3.5 w-3.5" /> Potential Duplicate
                </p>
                <p className="mt-1" style={{ color: 'var(--text-primary)' }}>
                  {duplicatePanel.reason}
                </p>
                {duplicatePanel.original && (
                  <Link
                    to={`/ops/case360/${duplicatePanel.original.sys_id}`}
                    className="mt-1.5 inline-block font-mono font-bold underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    Original: {duplicatePanel.original.case_number}
                  </Link>
                )}
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)' }}>
                No duplicate active case detected. Prior history count: {duplicatePanel.prior_history_count}.
              </p>
            )}
          </div>

          {/* Policy Guidance */}
          <div className="surface-card rounded-2xl p-5 space-y-2 text-xs">
            <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <BookOpen className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Policy Guidance
            </h2>
            <p className="leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
              {c.policy_guidance || explain?.policy_guidance || 'No policy guidance recorded for this case.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
