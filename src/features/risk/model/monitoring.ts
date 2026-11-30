import type { StatusTone } from "@/shared/components/statusTones";
import { t } from "@/shared/i18n/t";
import { formatCount, formatKobo, formatLagos, NO_VALUE } from "@/shared/lib/format";

export const RULE_CODES = [
  "large_transfer",
  "transfer_velocity",
  "new_device_large_transfer",
  "dormant_activity",
  "pin_lock",
  "login_lock",
] as const;
export type RuleCode = (typeof RULE_CODES)[number];

export const SEVERITIES = ["high", "medium", "low"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const ALERT_STATUSES = ["open", "in_case", "dismissed"] as const;
export type AlertStatus = (typeof ALERT_STATUSES)[number];

export const CASE_STATUSES = ["open", "investigating", "escalated", "closed"] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

export const SEVERITY_TONES: Record<Severity, StatusTone> = {
  low: "neutral",
  medium: "warning",
  high: "danger",
};

export const ALERT_STATUS_TONES: Record<AlertStatus, StatusTone> = {
  open: "warning",
  in_case: "info",
  dismissed: "neutral",
};

export const CASE_STATUS_TONES: Record<CaseStatus, StatusTone> = {
  open: "warning",
  investigating: "info",
  escalated: "danger",
  closed: "neutral",
};

export interface RiskAlert {
  id: string;
  rule: RuleCode;
  severity: Severity;
  status: AlertStatus;
  /** What the rule saw. Amounts are kobo. */
  amountKobo: number | null;
  count: number | null;
  windowMinutes: number | null;
  lastActivityAt: string | null;
  occurredAt: string;
  customerId: string;
  customerName: string;
  caseId: string | null;
  caseNumber: number | null;
  dismissReason: string | null;
  dismissedBy: string | null;
}

export interface RiskCase {
  id: string;
  number: number;
  title: string;
  status: CaseStatus;
  outcome: string | null;
  customerId: string;
  customerName: string;
  assigneeName: string | null;
  assigned: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  alertCount: number;
}

export interface CaseNote {
  id: number;
  /** `change` is written by the system when the case changes. */
  kind: "note" | "change";
  body: string;
  author: string | null;
  createdAt: string;
}

export interface RiskCaseDetail extends RiskCase {
  alerts: RiskAlert[];
  notes: CaseNote[];
  nextStatuses: CaseStatus[];
}

export interface RiskRules {
  check: { status: string; lastSucceededAt: string | null };
  thresholds: {
    lookbackHours: number;
    largeTransferKobo: number;
    velocityCount: number;
    velocityWindowMinutes: number;
    newDeviceHours: number;
    newDeviceTransferKobo: number;
    dormantDays: number;
  };
  rules: { code: RuleCode; severity: Severity }[];
}

/** What the rule saw, in one sentence. */
export function describeAlert(alert: RiskAlert): string {
  const amount = alert.amountKobo === null ? NO_VALUE : formatKobo(alert.amountKobo);
  return t(`monitoring.what.${alert.rule}`, {
    amount,
    count: alert.count === null ? NO_VALUE : formatCount(alert.count),
    minutes: alert.windowMinutes ?? NO_VALUE,
    date: alert.lastActivityAt ? formatLagos(alert.lastActivityAt) : NO_VALUE,
  });
}

/** What makes a rule fire, with the current thresholds filled in. */
export function describeRule(code: RuleCode, limits: RiskRules["thresholds"]): string {
  const amount =
    code === "large_transfer" ? limits.largeTransferKobo : limits.newDeviceTransferKobo;
  return t(`monitoring.rules.${code}`, {
    amount: formatKobo(amount),
    count: limits.velocityCount,
    minutes: limits.velocityWindowMinutes,
    hours: limits.newDeviceHours,
    days: limits.dormantDays,
  });
}
