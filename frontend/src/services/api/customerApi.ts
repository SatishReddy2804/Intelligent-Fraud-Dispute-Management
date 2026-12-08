import { apiRequest } from './client';
import {
  CaseAttachment,
  CustomerAccount,
  CustomerCase,
  CustomerTransaction,
  TimelineEntry,
  TriagePreviewResponse,
} from '@/types/api';

export interface CreateCaseInput {
  account: string;
  transaction?: string;
  case_type:
    | 'unauthorized_transaction'
    | 'duplicate_charge'
    | 'payment_failure'
    | 'atm_cash_withdrawal_issue'
    | 'card_not_received'
    | 'other';
  customer_statement: string;
  incident_date_time: string;
  disputed_amount?: number;
  preferred_contact_method?: 'mobile_banking' | 'online_banking' | 'branch' | 'phone' | 'email';
}

export const customerApi = {
  getAccounts: () =>
    apiRequest<{ customer: { full_name: string; customer_number: string; email: string }; accounts: CustomerAccount[] }>(
      '/api/customer/accounts'
    ),

  getTransactions: (accountId?: string, limit = 50) => {
    const params = new URLSearchParams();
    if (accountId) params.set('account_id', accountId);
    params.set('limit', String(limit));
    return apiRequest<{ account: CustomerAccount | null; limit: number; transactions: CustomerTransaction[] }>(
      `/api/customer/transactions?${params.toString()}`
    );
  },

  getCases: () =>
    apiRequest<{ customer: { full_name: string; customer_number: string }; cases: CustomerCase[] }>(
      '/api/customer/cases'
    ),

  getCaseDetail: (caseId: string) =>
    apiRequest<{
      detail: CustomerCase;
      account: CustomerAccount | null;
      transaction: CustomerTransaction | null;
      timeline: TimelineEntry[];
      actions_taken: { label: string; at_display: string }[];
      investigation: { status: string; status_label: string; assigned_team_label: string; steps_completed: number };
      csat: { eligible: boolean; score: string; feedback: string };
    }>(`/api/customer/cases/${encodeURIComponent(caseId)}`),

  triagePreview: (payload: CreateCaseInput) =>
    apiRequest<TriagePreviewResponse>('/api/customer/triage-preview', {
      method: 'POST',
      body: payload,
    }),

  createCase: (payload: CreateCaseInput) =>
    apiRequest<{
      sys_id: string;
      case_number: string;
      case_status: string;
      case_status_label: string;
      expected_resolution_display: string;
      assigned_team_label: string;
      assessment: TriagePreviewResponse;
      duplicate: { is_duplicate: boolean; of_case_number: string; of_case_sys_id: string };
    }>('/api/customer/cases', {
      method: 'POST',
      body: payload,
    }),

  addComment: (caseId: string, message: string) =>
    apiRequest<{ entry: TimelineEntry | null }>(`/api/customer/cases/${encodeURIComponent(caseId)}/comments`, {
      method: 'POST',
      body: { message },
    }),

  submitCsat: (caseId: string, score: number, feedback: string) =>
    apiRequest<{ customer_satisfaction_score: number; customer_feedback: string }>(
      `/api/customer/cases/${encodeURIComponent(caseId)}/csat`,
      {
        method: 'POST',
        body: { score, feedback },
      }
    ),

  getAttachments: (caseId: string) =>
    apiRequest<{ attachments: CaseAttachment[] }>(`/api/customer/cases/${encodeURIComponent(caseId)}/attachments`),

  uploadAttachment: (
    caseId: string,
    payload: { file_name: string; content_type: string; content_base64: string }
  ) =>
    apiRequest<CaseAttachment>(`/api/customer/cases/${encodeURIComponent(caseId)}/attachments`, {
      method: 'POST',
      body: payload,
    }),
};
