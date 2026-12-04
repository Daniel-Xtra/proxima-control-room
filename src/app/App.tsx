import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ApprovalRulesPage, RoleEditorPage, RolesPage, StaffPage } from "@/features/access";
import { PlatformConfigPage, ProvidersPage } from "@/features/platform-config";
import { ProviderBalancesPage } from "@/features/provider-balances";
import { AuthSettingsPage } from "@/features/auth-settings";
import {
  AuthProvider,
  AcceptInvitationPage,
  ResetPasswordPage,
  RequirePermission,
  SecuritySettingsPage,
} from "@/features/auth";
import {
  BroadcastDetailPage,
  BroadcastsPage,
  NewBroadcastPage,
  TemplatesPage,
  SegmentsPage,
} from "@/features/broadcasts";
import {
  BulkTransferDetailPage,
  BulkTransfersPage,
  NewBulkTransferPage,
  PlatformWalletsPage,
} from "@/features/bulk-transfers";
import { BannersPage } from "@/features/content";
import { CustomerDetailPage, CustomersPage, UpgradeRequestsPage } from "@/features/customers";
import {
  MerchantBusinessPage,
  MerchantPage,
  MerchantsPage,
  MerchantTerminalPage,
} from "@/features/merchants";
import { OverviewPage } from "@/features/overview";
import { ReportsPage } from "@/features/reports";
import { RequestsPage } from "@/features/requests";
import {
  AuditLogPage,
  CaseDetailPage,
  LockPolicyPage,
  MonitoringPage,
  WebhookWhitelistPage,
} from "@/features/risk";
import { SavingsPage, SavingsSettingsPage } from "@/features/savings";
import { WalletsPage } from "@/features/wallets";
import {
  JobsQueuesPage,
  MissingAccountNumbersPage,
  ServiceStatusPage,
} from "@/features/system-health";
import { TransactionsPage } from "@/features/transactions";
import { Toaster } from "@/shared/components/ui/Sonner";
import { AppShell } from "./layouts/AppShell";
import { ScrollToTop } from "./ScrollToTop";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/accept-invite" element={<AcceptInvitationPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route element={<AppShell />}>
              <Route index element={<OverviewPage />} />
              <Route
                path="reports"
                element={
                  <RequirePermission permission={["report:view", "report:view_finance"]}>
                    <ReportsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="customers"
                element={
                  <RequirePermission permission="customer:view">
                    <CustomersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="customers/upgrade-requests"
                element={
                  <RequirePermission permission="kyc:view">
                    <UpgradeRequestsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="customers/:id"
                element={
                  <RequirePermission permission="customer:view">
                    <CustomerDetailPage />
                  </RequirePermission>
                }
              />
              <Route
                path="transactions"
                element={
                  <RequirePermission permission="transaction:view">
                    <TransactionsPage />
                  </RequirePermission>
                }
              />
              <Route path="requests" element={<RequestsPage />} />
              <Route
                path="merchants"
                element={
                  <RequirePermission permission="merchant:view">
                    <MerchantsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="merchants/:merchantId"
                element={
                  <RequirePermission permission="merchant:view">
                    <MerchantPage />
                  </RequirePermission>
                }
              />
              <Route
                path="merchants/businesses/:businessId"
                element={
                  <RequirePermission permission="merchant:view">
                    <MerchantBusinessPage />
                  </RequirePermission>
                }
              />
              <Route
                path="merchants/businesses/:businessId/terminals/:terminalId"
                element={
                  <RequirePermission permission="merchant:view">
                    <RequirePermission permission="transaction:view">
                      <MerchantTerminalPage />
                    </RequirePermission>
                  </RequirePermission>
                }
              />
              <Route
                path="wallets"
                element={
                  <RequirePermission permission="wallet:view">
                    <WalletsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="savings"
                element={
                  <RequirePermission permission="savings:view">
                    <SavingsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="bulk-transfers"
                element={
                  <RequirePermission permission="bulk_transfer:view">
                    <BulkTransfersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="bulk-transfers/new"
                element={
                  <RequirePermission permission="bulk_transfer:initiate">
                    <NewBulkTransferPage />
                  </RequirePermission>
                }
              />
              <Route
                path="platform-wallets"
                element={
                  <RequirePermission permission="platform_wallet:view">
                    <PlatformWalletsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="bulk-transfers/:id"
                element={
                  <RequirePermission permission="bulk_transfer:view">
                    <BulkTransferDetailPage />
                  </RequirePermission>
                }
              />
              <Route
                path="content/broadcasts"
                element={
                  <RequirePermission permission="content:view">
                    <BroadcastsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="content/broadcast-templates"
                element={
                  <RequirePermission permission="content:view">
                    <TemplatesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="content/audience-segments"
                element={
                  <RequirePermission permission="content:view">
                    <SegmentsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="content/broadcasts/new"
                element={
                  <RequirePermission permission="content:edit">
                    <NewBroadcastPage />
                  </RequirePermission>
                }
              />
              <Route
                path="content/broadcasts/:id"
                element={
                  <RequirePermission permission="content:view">
                    <BroadcastDetailPage />
                  </RequirePermission>
                }
              />
              <Route
                path="content/banners"
                element={
                  <RequirePermission permission="content:view">
                    <BannersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="risk/monitoring"
                element={
                  <RequirePermission permission="compliance:view_alerts">
                    <MonitoringPage />
                  </RequirePermission>
                }
              />
              <Route
                path="risk/cases/:id"
                element={
                  <RequirePermission permission="compliance:view_alerts">
                    <CaseDetailPage />
                  </RequirePermission>
                }
              />
              <Route
                path="risk/lock-policy"
                element={
                  <RequirePermission permission="security_policy:edit">
                    <LockPolicyPage />
                  </RequirePermission>
                }
              />
              <Route
                path="risk/webhook-whitelist"
                element={
                  <RequirePermission permission="integrations:view">
                    <WebhookWhitelistPage />
                  </RequirePermission>
                }
              />
              <Route
                path="risk/audit-log"
                element={
                  <RequirePermission permission="audit_log:view">
                    <AuditLogPage />
                  </RequirePermission>
                }
              />
              <Route
                path="system/status"
                element={
                  <RequirePermission permission="queues:view">
                    <ServiceStatusPage />
                  </RequirePermission>
                }
              />
              <Route
                path="system/jobs"
                element={
                  <RequirePermission
                    permission={["webhook_delivery:view", "queues:view", "jobs:view"]}
                  >
                    <JobsQueuesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="system/missing-account-numbers"
                element={
                  <RequirePermission permission="customer:view">
                    <MissingAccountNumbersPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/staff"
                element={
                  <RequirePermission permission="staff:view">
                    <StaffPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/roles"
                element={
                  <RequirePermission permission="staff:view">
                    <RolesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/roles/:id"
                element={
                  <RequirePermission permission="roles:manage">
                    <RoleEditorPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/approval-rules"
                element={
                  <RequirePermission permission="approval_rules:view">
                    <ApprovalRulesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/platform-config"
                element={
                  <RequirePermission permission="config:view">
                    <PlatformConfigPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/savings"
                element={
                  <RequirePermission permission="savings:config_view">
                    <SavingsSettingsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="provider-balances"
                element={
                  <RequirePermission permission="provider_balance:view">
                    <ProviderBalancesPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/admin-sign-in"
                element={
                  <RequirePermission permission="admin_auth:manage">
                    <AuthSettingsPage />
                  </RequirePermission>
                }
              />
              <Route
                path="settings/providers"
                element={
                  <RequirePermission permission="provider:view">
                    <ProvidersPage />
                  </RequirePermission>
                }
              />
              <Route path="settings/security" element={<SecuritySettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}
