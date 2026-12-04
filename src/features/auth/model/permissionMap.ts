import type { Permission } from "./permissions";

/**
 * The backend grants dotted codes (`customer.freeze.request`); the UI checks `resource:action`
 * permissions. A UI permission is held when the admin has ANY of its backend codes.
 *
 * An empty list means the backend has no matching permission yet, so the UI denies it for
 * everyone. Add the code here once the endpoint and permission exist.
 */
export const PERMISSION_SOURCES: Record<Permission, readonly string[]> = {
  "customer:view": ["customer.view"],
  "customer:view_sensitive": ["customer.view_pii"],
  "customer:export": ["customer.export"],
  "customer:upload_documents": [],
  "customer:reset_password": ["customer.password_reset.request"],
  "customer:unlock": ["customer.unlock_login.request"],
  "customer:restrict": ["customer.restrict.request"],
  "customer:restrict_approve": ["customer.restrict.approve"],
  "support_note:view": ["customer.note.view"],
  "support_note:create": ["customer.note.create"],
  "customer:deactivate": [],
  // The backend code predates this action: it was granted for the BankOne repair it replaced.
  "customer:request_account_number": ["customer.bankone_repair.execute"],

  "freeze_request:initiate": ["customer.freeze.request"],
  "freeze_request:approve": ["customer.freeze.approve"],
  "unfreeze_request:initiate": ["customer.unfreeze.request"],
  "unfreeze_request:approve": ["customer.unfreeze.approve"],
  "limit_request:initiate": ["customer.limit_change.request"],
  "limit_request:approve": ["customer.limit_change.approve"],
  "unlock_request:approve": ["customer.unlock_login.approve"],
  "password_reset_request:approve": ["customer.password_reset.approve"],
  "request:view_all": [
    "customer.freeze.approve",
    "customer.unfreeze.approve",
    "customer.limit_change.approve",
    "customer.unlock_login.approve",
    "customer.password_reset.approve",
    "customer.restrict.approve",
    "ops.dlq.replay.approve",
    "txn.reversal.approve",
    "txn.refund.approve",
    // Wallet top-ups have no screen of their own for the decision: they are approved under Requests.
    "platform_wallet.topup.approve",
    "staff.change_role",
    "staff.mfa_reset",
    "staff.disable",
  ],

  "transaction:view": ["txn.view"],
  "wallet:view": ["wallet.view"],
  "merchant:view": ["merchant.view"],
  "transaction:export": ["txn.export"],
  "transaction:requery": ["txn.requery"],
  "transaction:reverse": ["txn.reversal.request"],
  "transaction:refund": ["txn.refund.request"],
  "reversal_request:approve": ["txn.reversal.approve"],
  "refund_request:approve": ["txn.refund.approve"],
  "transaction:retry": ["txn.retry"],

  "kyc:view": ["kyc.retail.view"],
  "kyc:view_documents": ["kyc.retail.document.view"],
  "kyc:review": ["kyc.retail.review"],
  "kyc:approve": ["kyc.retail.review"],
  "kyc:reject": ["kyc.retail.review"],
  "kyc:override": [],

  "savings:view": ["savings.view"],
  "savings:liquidate": [],
  "savings:config_view": ["savings.config.view"],
  "savings:config_edit": ["savings.config.change.request"],
  "savings:config_approve": ["savings.config.change.approve"],

  "bulk_transfer:view": ["bulk_transfer.view"],
  "bulk_transfer:initiate": ["bulk_transfer.initiate"],
  "bulk_transfer:fund": ["bulk_transfer.fund"],
  "bulk_transfer:approve": ["bulk_transfer.approve"],
  "platform_wallet:view": ["platform_wallet.view"],
  "platform_wallet:topup_request": ["platform_wallet.topup.request"],
  "platform_wallet:topup_approve": ["platform_wallet.topup.approve"],
  "provider_balance:view": ["provider.balance.view"],

  "compliance:view_alerts": ["risk.alert.view"],
  "compliance:manage_alerts": ["risk.alert.manage"],
  "compliance:manage_cases": ["risk.case.manage"],
  "compliance:manage_risk_level": ["risk.flag.manage"],
  "compliance:manage_blocklist": [],

  "config:view": ["fee.view", "provider.view"],
  "config:edit": [
    "fee.change.request",
    "limits.tier.change.request",
    "provider.config.change.request",
  ],
  "config:approve": [
    "fee.change.approve",
    "limits.tier.change.approve",
    "provider.config.change.approve",
  ],
  "config:kill_switch": ["config.kill_switch"],
  "approval_rules:view": ["approval.rule.view"],
  "approval_rules:manage": ["approval.rule.manage"],

  "content:view": ["banner.manage", "notification.view", "broadcast.view"],
  "content:edit": ["banner.manage", "broadcast.request", "broadcast.template.manage"],
  "content:publish": ["banner.manage", "broadcast.approve"],

  "report:view": ["report.compliance.generate"],
  "report:view_finance": ["report.finance.view"],
  "report:schedule": [],
  "report:export": [],

  "audit_log:view": ["audit.view"],
  "integrations:view": ["webhook_ip.manage"],
  "integrations:manage": ["webhook_ip.manage"],
  "webhook_delivery:view": ["ops.dlq.inspect"],
  "queues:view": ["ops.queue.view"],
  "jobs:view": ["ops.cron.view"],
  "jobs:run": ["ops.cron.run"],
  "queues:manage": ["ops.dlq.replay.request"],
  // The server guards a webhook resend and a job replay request with the same code.
  "failed_job:replay": ["ops.dlq.replay.request"],
  "failed_job:replay_approve": ["ops.dlq.replay.approve"],
  "security_policy:edit": ["settings.account_lock.manage"],

  "staff:view": ["staff.view"],
  // Raising a role, access or authenticator change; another admin approves it.
  "staff:manage": ["staff.change.request"],
  "staff:invite": ["staff.invite"],
  "provider:view": ["provider.view"],
  "provider:manage": ["provider.config.change.request"],
  "staff_change:approve": ["staff.change_role", "staff.mfa_reset", "staff.disable"],
  "staff:revoke_sessions": ["staff.session.revoke"],
  "roles:manage": ["role.manage"],
  "2fa:reset": ["staff.mfa_reset"],
  "admin_auth:manage": ["settings.admin_auth.manage"],
};

export function toUiPermissions(granted: readonly string[]): Permission[] {
  const held = new Set(granted);
  return (Object.keys(PERMISSION_SOURCES) as Permission[]).filter((permission) =>
    PERMISSION_SOURCES[permission].some((code) => held.has(code)),
  );
}
