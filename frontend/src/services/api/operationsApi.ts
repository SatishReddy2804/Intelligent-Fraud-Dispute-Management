import { apiRequest } from './client';
import { Case360Payload, OperationsSummary, QueueSection } from '@/types/api';

export const operationsApi = {
  getSummary: () => apiRequest<OperationsSummary>('/api/operations/summary'),

  getQueues: (limit = 25) =>
    apiRequest<{ sections: QueueSection[]; generated_at: string }>(`/api/operations/queues?limit=${limit}`),

  getQueue: (key: string, limit = 100) =>
    apiRequest<QueueSection>(`/api/operations/queues/${encodeURIComponent(key)}?limit=${limit}`),

  getMyWork: (limit = 25) =>
    apiRequest<{ user: string; group_count: number; sections: QueueSection[]; generated_at: string }>(
      `/api/operations/my-work?limit=${limit}`
    ),

  getCase360: (caseId: string) =>
    apiRequest<Case360Payload>(`/api/operations/case360/${encodeURIComponent(caseId)}`),
};
