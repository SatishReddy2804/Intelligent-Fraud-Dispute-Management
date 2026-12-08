import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, FileUp, Loader2, MessageSquare, Send, Star } from 'lucide-react';
import { ErrorState, SkeletonCard } from '@/components/ui/StateViews';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { customerApi } from '@/services/api/customerApi';

export function CustomerCaseDetailPage() {
  const { caseId = '' } = useParams();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [csatScore, setCsatScore] = useState(5);
  const [csatFeedback, setCsatFeedback] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const detailQuery = useQuery({
    queryKey: ['customer', 'case', caseId],
    queryFn: () => customerApi.getCaseDetail(caseId),
    enabled: Boolean(caseId),
  });

  const attachmentsQuery = useQuery({
    queryKey: ['customer', 'case-attachments', caseId],
    queryFn: () => customerApi.getAttachments(caseId),
    enabled: Boolean(caseId),
  });

  const commentMutation = useMutation({
    mutationFn: (msg: string) => customerApi.addComment(caseId, msg),
    onSuccess: () => {
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['customer', 'case', caseId] });
    },
  });

  const csatMutation = useMutation({
    mutationFn: () => customerApi.submitCsat(caseId, csatScore, csatFeedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer', 'case', caseId] });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (payload: { file_name: string; content_type: string; content_base64: string }) =>
      customerApi.uploadAttachment(caseId, payload),
    onSuccess: () => {
      setUploadError(null);
      queryClient.invalidateQueries({ queryKey: ['customer', 'case-attachments', caseId] });
    },
    onError: (err) => {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Files must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      uploadMutation.mutate({
        file_name: file.name,
        content_type: file.type || 'application/pdf',
        content_base64: base64,
      });
    };
    reader.readAsDataURL(file);
  };

  if (detailQuery.isLoading) return <SkeletonCard rows={7} />;
  if (detailQuery.error || !detailQuery.data) {
    return (
      <ErrorState
        message={detailQuery.error instanceof Error ? detailQuery.error.message : 'Case not found.'}
        onRetry={() => detailQuery.refetch()}
      />
    );
  }

  const { detail, account, transaction, timeline, actions_taken, csat } = detailQuery.data;
  const attachments = attachmentsQuery.data?.attachments || [];

  return (
    <div className="space-y-6">
      <Link to="/portal/cases" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
        <ArrowLeft className="h-3.5 w-3.5" /> Back to My Cases
      </Link>

      {/* Case Header */}
      <div className="surface-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-base font-bold" style={{ color: 'var(--accent)' }}>
                {detail.case_number}
              </span>
              <StatusBadge value={detail.case_status} label={detail.case_status_label} />
              <StatusBadge value={detail.sla_status} label={`SLA: ${detail.sla_status.replace('_', ' ')}`} />
            </div>
            <h1 className="mt-2 text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {detail.case_type_label}
            </h1>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Assigned Team: {detail.assigned_team_label} • Opened {detail.opened_display}
              {detail.expected_resolution_display ? ` • Target Resolution: ${detail.expected_resolution_display}` : ''}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Disputed Amount
            </p>
            <p className="font-mono text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {detail.currency} {detail.disputed_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Timeline & Comments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Statement */}
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              Submitted Report
            </h2>
            <p className="text-xs leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
              {detail.customer_statement}
            </p>
            {detail.resolution_summary && (
              <div className="mt-4 rounded-xl p-3.5" style={{ backgroundColor: 'var(--status-success-bg)' }}>
                <p className="text-xs font-bold" style={{ color: 'var(--status-success)' }}>
                  Resolution Outcome ({detail.resolution_code_label})
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-primary)' }}>
                  {detail.resolution_summary}
                </p>
              </div>
            )}
          </div>

          {/* Reply to Specialist */}
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3" style={{ color: 'var(--text-primary)' }}>
              <MessageSquare className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Send an Update or Reply
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (comment.trim().length >= 2) commentMutation.mutate(comment.trim());
              }}
              className="space-y-3"
            >
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a message for the investigation team..."
                className="w-full rounded-xl border p-3 text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
              />
              <button
                type="submit"
                disabled={commentMutation.isPending || comment.trim().length < 2}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                {commentMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Send Message
              </button>
            </form>
          </div>

          {/* Investigation Timeline */}
          <div className="surface-card rounded-2xl p-5">
            <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Investigation Timeline
            </h2>
            <div className="space-y-4">
              {timeline.map((item) => (
                <div key={item.id} className="border-l-2 pl-4 pb-1" style={{ borderColor: 'var(--accent)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </p>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {item.at_display}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Context, Actions Taken, Evidence, CSAT */}
        <div className="space-y-6">
          {(account || transaction) && (
            <div className="surface-card rounded-2xl p-5 space-y-3 text-xs">
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Linked Financial Context
              </h2>
              {account && (
                <div>
                  <p style={{ color: 'var(--text-muted)' }}>Account</p>
                  <p className="font-mono font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {account.account_type_label} • {account.account_number_masked}
                  </p>
                </div>
              )}
              {transaction && (
                <div>
                  <p style={{ color: 'var(--text-muted)' }}>Disputed Transaction</p>
                  <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {transaction.merchant_name} ({transaction.transaction_reference})
                  </p>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    {transaction.transaction_date_display} • {transaction.card_masked}
                  </p>
                </div>
              )}
            </div>
          )}

          {actions_taken.length > 0 && (
            <div className="surface-card rounded-2xl p-5">
              <h2 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>
                Actions Taken
              </h2>
              <ul className="space-y-2 text-xs">
                {actions_taken.map((a, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{a.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Evidence Attachments */}
          <div className="surface-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Supporting Evidence
            </h2>
            <label
              className="flex items-center justify-center gap-2 rounded-xl border border-dashed p-3 text-xs font-semibold cursor-pointer hover:opacity-80"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--accent)' }}
            >
              <FileUp className="h-4 w-4" />
              {uploadMutation.isPending ? 'Uploading...' : 'Upload PDF, Image or Text (max 5 MB)'}
              <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt" />
            </label>
            {uploadError && (
              <p className="text-[11px]" style={{ color: 'var(--status-danger)' }}>
                {uploadError}
              </p>
            )}
            {attachments.length > 0 && (
              <ul className="space-y-2 text-xs">
                {attachments.map((att) => (
                  <li
                    key={att.sys_id}
                    className="flex items-center justify-between rounded-lg px-3 py-2"
                    style={{ backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <span className="truncate font-medium" style={{ color: 'var(--text-primary)' }}>
                      {att.file_name}
                    </span>
                    <span className="text-[11px] shrink-0 ml-2" style={{ color: 'var(--text-muted)' }}>
                      {Math.round(att.size_bytes / 1024)} KB
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* CSAT Feedback */}
          {csat.eligible && (
            <div className="surface-card rounded-2xl p-5 space-y-3">
              <h2 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Satisfaction Feedback
              </h2>
              {csat.score ? (
                <div className="text-xs">
                  <p className="font-semibold" style={{ color: 'var(--status-success)' }}>
                    Thank you! You rated this case {csat.score}/5.
                  </p>
                  {csat.feedback && (
                    <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
                      "{csat.feedback}"
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCsatScore(n)}
                        className="p-1.5 rounded-lg cursor-pointer"
                        aria-label={`Rate ${n} stars`}
                      >
                        <Star
                          className="h-5 w-5"
                          fill={n <= csatScore ? 'var(--status-warning)' : 'none'}
                          style={{ color: n <= csatScore ? 'var(--status-warning)' : 'var(--text-muted)' }}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={csatFeedback}
                    onChange={(e) => setCsatFeedback(e.target.value)}
                    placeholder="Share optional feedback..."
                    className="w-full rounded-xl border p-2.5 text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-strong)' }}
                  />
                  <button
                    type="button"
                    onClick={() => csatMutation.mutate()}
                    disabled={csatMutation.isPending}
                    className="w-full rounded-xl py-2 text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
                  >
                    Submit Feedback
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
