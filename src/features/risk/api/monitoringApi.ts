import { request } from "@/shared/api/client";
import { fromApiAmount } from "@/shared/api/money";
import type {
  AlertStatus,
  CaseNote,
  CaseStatus,
  RiskAlert,
  RiskCase,
  RiskCaseDetail,
  RiskRules,
  RuleCode,
  Severity,
} from "../model/monitoring";

export const monitoringKeys = {
  all: ["risk-monitoring"] as const,
  rules: ["risk-monitoring", "rules"] as const,
  alerts: (filters: AlertFilters) => ["risk-monitoring", "alerts", filters] as const,
  cases: (filters: CaseFilters) => ["risk-monitoring", "cases", filters] as const,
  case: (id: string) => ["risk-monitoring", "case", id] as const,
};

interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

interface AlertRow {
  id: string;
  rule_code: RuleCode;
  severity: Severity;
  status: AlertStatus;
  details: {
    amount?: number;
    count?: number;
    window_minutes?: number;
    last_activity_at?: string;
  };
  occurred_at: string;
  customer_id: string;
  customer_name: string | null;
  case_id: string | null;
  case_number: number | null;
  dismiss_reason: string | null;
  dismissed_by_name: string | null;
}

interface CaseRow {
  id: string;
  number: number;
  title: string;
  status: CaseStatus;
  outcome: string | null;
  customer_id: string;
  customer_name: string | null;
  assignee_id: string | null;
  assignee_name: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  alert_count: number;
}

interface CaseDetailRow extends CaseRow {
  alerts: AlertRow[];
  notes: {
    id: number;
    kind: CaseNote["kind"];
    body: string;
    author_name: string | null;
    created_at: string;
  }[];
  next_statuses: CaseStatus[];
}

const short = (id: string) => id.slice(0, 8);

const toAlert = (row: AlertRow): RiskAlert => ({
  id: row.id,
  rule: row.rule_code,
  severity: row.severity,
  status: row.status,
  amountKobo: row.details.amount === undefined ? null : fromApiAmount(row.details.amount),
  count: row.details.count ?? null,
  windowMinutes: row.details.window_minutes ?? null,
  lastActivityAt: row.details.last_activity_at ?? null,
  occurredAt: row.occurred_at,
  customerId: row.customer_id,
  customerName: row.customer_name ?? short(row.customer_id),
  caseId: row.case_id,
  caseNumber: row.case_number,
  dismissReason: row.dismiss_reason,
  dismissedBy: row.dismissed_by_name,
});

const toCase = (row: CaseRow): RiskCase => ({
  id: row.id,
  number: row.number,
  title: row.title,
  status: row.status,
  outcome: row.outcome,
  customerId: row.customer_id,
  customerName: row.customer_name ?? short(row.customer_id),
  assigneeName: row.assignee_name,
  assigned: row.assignee_id !== null,
  createdBy: row.created_by_name,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  closedAt: row.closed_at,
  alertCount: row.alert_count,
});

const toDetail = (row: CaseDetailRow): RiskCaseDetail => ({
  ...toCase(row),
  alerts: row.alerts.map(toAlert),
  notes: row.notes.map((note) => ({
    id: note.id,
    kind: note.kind,
    body: note.body,
    author: note.author_name,
    createdAt: note.created_at,
  })),
  nextStatuses: row.next_statuses,
});

export async function getRiskRules(): Promise<RiskRules> {
  const result = await request<{
    check: { status: string; last_succeeded_at: string | null };
    thresholds: RiskRules["thresholds"];
    rules: RiskRules["rules"];
  }>("/admin/risk/rules");
  return {
    check: { status: result.check.status, lastSucceededAt: result.check.last_succeeded_at },
    thresholds: result.thresholds,
    rules: result.rules,
  };
}

export interface AlertFilters {
  status?: AlertStatus;
  rule?: RuleCode;
  severity?: Severity;
  customerId?: string;
  page: number;
  limit: number;
}

export async function listAlerts(filters: AlertFilters) {
  const result = await request<Paged<AlertRow>>("/admin/risk/alerts", {
    query: {
      status: filters.status,
      rule: filters.rule,
      severity: filters.severity,
      customer_id: filters.customerId,
      page: filters.page,
      limit: filters.limit,
    },
  });
  return { ...result, items: result.items.map(toAlert) };
}

export interface CaseFilters {
  status?: CaseStatus | "active";
  mine?: boolean;
  customerId?: string;
  page: number;
  limit: number;
}

export async function listCases(filters: CaseFilters) {
  const result = await request<Paged<CaseRow>>("/admin/risk/cases", {
    query: {
      status: filters.status,
      mine: filters.mine ? "true" : undefined,
      customer_id: filters.customerId,
      page: filters.page,
      limit: filters.limit,
    },
  });
  return { ...result, items: result.items.map(toCase) };
}

const casePath = (id: string) => `/admin/risk/cases/${encodeURIComponent(id)}`;

export const getCase = async (id: string) => toDetail(await request<CaseDetailRow>(casePath(id)));

export async function openCase(input: {
  customerId: string;
  title: string;
  alertIds: string[];
  note?: string;
}) {
  const created = await request<CaseDetailRow>("/admin/risk/cases", {
    method: "POST",
    body: {
      customer_id: input.customerId,
      title: input.title,
      alert_ids: input.alertIds,
      ...(input.note ? { note: input.note } : {}),
    },
  });
  return toDetail(created);
}

export function updateCase(
  id: string,
  change: { status?: CaseStatus; assignee?: "me" | "none"; outcome?: string },
) {
  return request(casePath(id), { method: "PATCH", body: change });
}

export function addCaseNote(id: string, body: string) {
  return request(`${casePath(id)}/notes`, { method: "POST", body: { body } });
}

export function addCaseAlerts(id: string, alertIds: string[]) {
  return request(`${casePath(id)}/alerts`, { method: "POST", body: { alert_ids: alertIds } });
}

export function dismissAlert(id: string, reason: string) {
  return request(`/admin/risk/alerts/${encodeURIComponent(id)}/dismiss`, {
    method: "POST",
    body: { reason },
  });
}
