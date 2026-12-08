import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CustomerLayout } from '@/components/layout/CustomerLayout';
import { OperationsLayout } from '@/components/layout/OperationsLayout';
import { SkeletonCard, UnauthorizedState } from '@/components/ui/StateViews';
import { useAuth } from '@/services/auth/AuthProvider';

const LandingPage = lazy(() => import('@/features/landing/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })));

const CustomerDashboardPage = lazy(() =>
  import('@/features/customer/CustomerDashboardPage').then((m) => ({ default: m.CustomerDashboardPage }))
);
const TransactionsPage = lazy(() =>
  import('@/features/transactions/TransactionsPage').then((m) => ({ default: m.TransactionsPage }))
);
const DisputeIntakePage = lazy(() =>
  import('@/features/disputes/DisputeIntakePage').then((m) => ({ default: m.DisputeIntakePage }))
);
const MyCasesPage = lazy(() =>
  import('@/features/case-tracking/MyCasesPage').then((m) => ({ default: m.MyCasesPage }))
);
const CustomerCaseDetailPage = lazy(() =>
  import('@/features/case-tracking/CustomerCaseDetailPage').then((m) => ({ default: m.CustomerCaseDetailPage }))
);

const OperationsDashboardPage = lazy(() =>
  import('@/features/operations/OperationsDashboardPage').then((m) => ({ default: m.OperationsDashboardPage }))
);
const CaseQueuePage = lazy(() =>
  import('@/features/case-queue/CaseQueuePage').then((m) => ({ default: m.CaseQueuePage }))
);
const MyWorkPage = lazy(() =>
  import('@/features/operations/MyWorkPage').then((m) => ({ default: m.MyWorkPage }))
);
const Case360Page = lazy(() =>
  import('@/features/case360/Case360Page').then((m) => ({ default: m.Case360Page }))
);
const AiTriagePage = lazy(() =>
  import('@/features/ai-triage/AiTriagePage').then((m) => ({ default: m.AiTriagePage }))
);
const PolicyKnowledgePage = lazy(() =>
  import('@/features/policies/PolicyKnowledgePage').then((m) => ({ default: m.PolicyKnowledgePage }))
);
const AnalyticsPage = lazy(() =>
  import('@/features/analytics/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const InvestigationTasksPage = lazy(() =>
  import('@/features/operations/OpsUtilityPages').then((m) => ({ default: m.InvestigationTasksPage }))
);
const OpsCommunicationsPage = lazy(() =>
  import('@/features/operations/OpsUtilityPages').then((m) => ({ default: m.OpsCommunicationsPage }))
);
const OpsSettingsPage = lazy(() =>
  import('@/features/operations/OpsUtilityPages').then((m) => ({ default: m.OpsSettingsPage }))
);

function RouteLoader() {
  return (
    <div className="mx-auto max-w-5xl p-6">
      <SkeletonCard rows={5} />
    </div>
  );
}

function RequireRole({ role, children }: { role: 'customer' | 'staff'; children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isLoading) return <RouteLoader />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (role === 'customer' && !user.hasCustomerAccess) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <UnauthorizedState message="Your ServiceNow account does not have a linked SafeTrace customer profile." />
      </div>
    );
  }
  if (role === 'staff' && !user.hasStaffAccess) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <UnauthorizedState message="An authorized SafeTrace operations role is required to access the Operations Console." />
      </div>
    );
  }
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Customer Banking Portal */}
        <Route
          path="/portal"
          element={
            <RequireRole role="customer">
              <CustomerLayout />
            </RequireRole>
          }
        >
          <Route index element={<CustomerDashboardPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="report-fraud" element={<DisputeIntakePage defaultMode="fraud" />} />
          <Route path="submit-dispute" element={<DisputeIntakePage defaultMode="dispute" />} />
          <Route path="cases" element={<MyCasesPage />} />
          <Route path="cases/:caseId" element={<CustomerCaseDetailPage />} />
        </Route>

        {/* Operations Console */}
        <Route
          path="/ops"
          element={
            <RequireRole role="staff">
              <OperationsLayout />
            </RequireRole>
          }
        >
          <Route index element={<OperationsDashboardPage />} />
          <Route path="queue" element={<CaseQueuePage />} />
          <Route path="my-work" element={<MyWorkPage />} />
          <Route path="fraud" element={<CaseQueuePage defaultFilter="fraud" />} />
          <Route path="disputes" element={<CaseQueuePage defaultFilter="disputes" />} />
          <Route path="case360" element={<Case360Page />} />
          <Route path="case360/:caseId" element={<Case360Page />} />
          <Route path="ai-triage" element={<AiTriagePage />} />
          <Route path="tasks" element={<InvestigationTasksPage />} />
          <Route path="policies" element={<PolicyKnowledgePage />} />
          <Route path="sla" element={<CaseQueuePage defaultFilter="sla" />} />
          <Route path="approvals" element={<CaseQueuePage defaultFilter="approvals" />} />
          <Route path="communications" element={<OpsCommunicationsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<OpsSettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
