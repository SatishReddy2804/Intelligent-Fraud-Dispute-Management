export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorPayload {
  success: false;
  error: {
    code: string;
    message: string;
    requestId?: string;
  };
}

export interface SessionUser {
  username: string;
  displayName: string;
  email: string;
  role: 'customer' | 'staff';
  customerProfile: {
    found: boolean;
    sys_id?: string;
    customer_number?: string;
    full_name?: string;
    email?: string;
    preferred_contact_channel?: string;
    preferred_contact_channel_label?: string;
  } | null;
  hasStaffAccess: boolean;
  hasCustomerAccess: boolean;
}

export interface CustomerAccount {
  sys_id: string;
  account_number_masked: string;
  account_type: string;
  account_type_label: string;
  account_status: string;
  account_status_label: string;
  currency: string;
  available_balance: number;
  available_balance_display: string;
  fraud_hold_flag: boolean;
}

export interface CustomerTransaction {
  sys_id: string;
  transaction_reference: string;
  transaction_date_time: string;
  transaction_date_display: string;
  merchant_name: string;
  merchant_category: string;
  amount: number;
  amount_display: string;
  currency: string;
  card_last_four: string;
  card_masked: string;
  channel: string;
  channel_label: string;
  transaction_type_label: string;
  status: string;
  status_label: string;
  country: string;
  atm_location: string;
  dispute_flag: boolean;
}

export interface CustomerCase {
  sys_id: string;
  case_number: string;
  case_type: string;
  case_type_label: string;
  case_status: string;
  case_status_label: string;
  intake_channel: string;
  intake_channel_label: string;
  urgency: string;
  urgency_label: string;
  assigned_team: string;
  assigned_team_label: string;
  disputed_amount: number;
  disputed_amount_display: string;
  currency: string;
  incident_date_time: string;
  incident_date_display: string;
  customer_statement: string;
  expected_resolution_date: string;
  expected_resolution_display: string;
  actual_resolution_date: string;
  actual_resolution_display: string;
  opened_at: string;
  opened_display: string;
  resolution_summary: string;
  resolution_code: string;
  resolution_code_label: string;
  provisional_credit_flag: boolean;
  provisional_credit_amount: number;
  provisional_credit_display: string;
  card_action: string;
  card_action_label: string;
  customer_satisfaction_score: string;
  customer_feedback: string;
  sla_breach_flag: boolean;
  sla_status: 'on_track' | 'at_risk' | 'breached';
  feedback_eligible: boolean;
  latest_update?: {
    sys_id: string;
    subject: string;
    message: string;
    sent_at_display: string;
  } | null;
}

export interface TimelineEntry {
  id: string;
  kind: 'communication' | 'milestone';
  title: string;
  body: string;
  direction: string;
  channel_label: string;
  at: string;
  at_display: string;
}

export interface CaseAttachment {
  sys_id: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  uploaded_display: string;
}

export interface TriagePreviewResponse {
  urgency: string;
  urgency_label: string;
  team_label: string;
  expected_resolution_display: string;
  next_steps: string[];
}

export interface OperationsBreakdownItem {
  value: string;
  label: string;
  count: number;
  query: string;
}

export interface OperationsSummary {
  total_open: number;
  total_disputed_amount: number;
  open_query: string;
  breakdowns: {
    priority: OperationsBreakdownItem[];
    risk_level: OperationsBreakdownItem[];
    assigned_team: OperationsBreakdownItem[];
    case_type: OperationsBreakdownItem[];
    sla: OperationsBreakdownItem[];
    assigned_group: OperationsBreakdownItem[];
  };
  generated_at: string;
}

export interface OperationsCaseRow {
  sys_id: string;
  case_number: string;
  case_type: string;
  case_type_label: string;
  priority: string;
  priority_label: string;
  risk_level: string;
  risk_level_label: string;
  risk_score: number;
  case_status: string;
  case_status_label: string;
  assigned_team: string;
  assigned_team_label: string;
  assigned_group_label: string;
  assigned_agent_label: string;
  customer_label: string;
  account_number_masked: string;
  card_last_four: string;
  expected_resolution_date: string;
  expected_resolution_display: string;
  disputed_amount: number;
  currency: string;
  sla_breach_flag: boolean;
  sla_status: 'on_track' | 'at_risk' | 'breached';
  escalation_level: number;
  recurrence_count: number;
  duplicate_of_case_label: string;
  provisional_credit_flag: boolean;
  provisional_credit_amount: number;
  ai_recommendation_excerpt: string;
}

export interface QueueSection {
  key: string;
  title: string;
  description: string;
  query: string;
  count: number;
  rows: OperationsCaseRow[];
}

export interface Case360Payload {
  case: OperationsCaseRow & {
    urgency: string;
    urgency_label: string;
    intake_channel: string;
    intake_channel_label: string;
    intent_classification: string;
    ai_recommendation: string;
    policy_guidance: string;
    customer_statement: string;
    incident_date_time: string;
    incident_date_time_display: string;
    actual_resolution_date: string;
    actual_resolution_display: string;
    resolution_code: string;
    resolution_code_label: string;
    resolution_summary: string;
    card_action: string;
    card_action_label: string;
    recovery_amount: number;
    customer_satisfaction_score: string;
    duplicate_of_case: string;
    duplicate_of_case_number: string;
  };
  customer360: {
    available: boolean;
    message: string;
    profile: {
      sys_id: string;
      customer_number: string;
      full_name: string;
      email: string;
      mobile_phone: string;
      kyc_status: string;
      kyc_status_label: string;
      risk_tier: string;
      risk_tier_label: string;
      preferred_contact_channel_label: string;
      active_flag: boolean;
    } | null;
    accounts: CustomerAccount[];
    recent_transactions: CustomerTransaction[];
    previous_cases: {
      sys_id: string;
      case_number: string;
      case_type_label: string;
      case_status_label: string;
      disputed_amount: number;
      currency: string;
      opened_display: string;
      resolution_code_label: string;
    }[];
    open_case_count: number;
  };
  transaction360: {
    available: boolean;
    message: string;
    transaction: (CustomerTransaction & { fraud_indicator?: boolean; is_recurring?: boolean }) | null;
    related_transactions: (CustomerTransaction & { match_reason?: string })[];
  };
  duplicatePanel: {
    is_duplicate: boolean;
    reason: string;
    prior_count: number;
    prior_history_count: number;
    original: {
      sys_id: string;
      case_number: string;
      case_type_label: string;
      case_status_label: string;
      disputed_amount: number;
      opened_display: string;
    } | null;
    prior_cases: {
      sys_id: string;
      case_number: string;
      case_type_label: string;
      case_status_label: string;
      disputed_amount: number;
      opened_display: string;
    }[];
  };
  tasks: {
    sys_id: string;
    number: string;
    task_type: string;
    task_type_label: string;
    status: string;
    status_label: string;
    priority: string;
    priority_label: string;
    due_date_display: string;
    assigned_group_label: string;
    assigned_agent_label: string;
    outcome: string;
  }[];
  communications: {
    sys_id: string;
    channel_label: string;
    direction: string;
    direction_label: string;
    subject: string;
    sent_at_display: string;
    delivery_status_label: string;
    triggered_by: string;
  }[];
  generated_at: string;
}

export interface AiAssessment {
  intent: string;
  case_type: string;
  case_type_source: string;
  risk_score: number;
  risk_level: string;
  urgency: string;
  priority: string;
  recommended_team: string;
  target_sla_hours: number;
  immediate_containment_action: {
    code: string;
    label: string;
    why: string;
  };
  recommended_actions: string[];
  recommended_investigation_tasks: { task_type: string; from_action: string }[];
  policy_guidance: string;
  handler_summary: string;
  risk_factors: string[];
  explanation: string;
  confidence: number;
  confidence_label: string;
  validation?: { valid: boolean; issues: string[] };
  advisory_only: boolean;
}
