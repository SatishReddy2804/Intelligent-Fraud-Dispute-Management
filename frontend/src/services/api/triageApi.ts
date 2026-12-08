import { apiRequest } from './client';
import { AiAssessment } from '@/types/api';

export const triageApi = {
  assess: (payload: {
    statement: string;
    customer_email?: string;
    customer_number?: string;
    account_number_masked?: string;
    transaction_reference?: string;
    amount?: number;
    date?: string;
    merchant?: string;
    channel?: string;
    case_type?: string;
  }) =>
    apiRequest<AiAssessment & { dry_run: boolean; case_created: boolean }>('/api/triage/assess', {
      method: 'POST',
      body: payload,
    }),

  validate: (payload: Record<string, unknown>) =>
    apiRequest<{
      valid: boolean;
      issues: { severity: 'error' | 'warning'; field: string; message: string }[];
      duplicate: { is_duplicate: boolean; of_case_number: string; of_case_sys_id: string; reason: string };
      inferred_case_type: string;
    }>('/api/triage/validate', {
      method: 'POST',
      body: payload,
    }),

  explain: (caseId: string) =>
    apiRequest<{
      case_sys_id: string;
      case_number: string;
      intent: string;
      risk_score: number;
      risk_level: string;
      urgency: string;
      priority: string;
      recommended_team: string;
      risk_factors: string[];
      explanation: string;
      handler_summary: string;
      confidence: number;
      confidence_label: string;
      policy_guidance: string;
      current_values: { assigned_team: string; priority: string; urgency: string; risk_level: string };
      human_overridden_fields: string[];
      audit_trail: string;
      advisory_only: boolean;
    }>(`/api/triage/explain/${encodeURIComponent(caseId)}`),

  override: (payload: {
    case_id: string;
    reason: string;
    overrides: Record<string, string>;
  }) =>
    apiRequest<{
      case_sys_id: string;
      case_number: string;
      applied: { field: string; from: string; to: string }[];
      overridden_by: string;
      reason: string;
    }>('/api/triage/override', {
      method: 'POST',
      body: payload,
    }),

  getPolicy: (caseType = 'any', riskLevel = 'any') =>
    apiRequest<{ case_type: string; risk_level: string; guidance: string; found: boolean }>(
      `/api/triage/policy?case_type=${encodeURIComponent(caseType)}&risk_level=${encodeURIComponent(riskLevel)}`
    ),
};
