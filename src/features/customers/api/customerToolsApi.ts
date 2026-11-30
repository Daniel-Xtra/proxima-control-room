import type { RestrictionType } from "@/features/requests";
import { request } from "@/shared/api/client";

export type RiskLevel = "none" | "low" | "medium" | "high" | "blocked";
export const RISK_LEVELS: RiskLevel[] = ["none", "low", "medium", "high", "blocked"];

export const customerToolKeys = {
  restrictions: (id: string) => ["customers", "restrictions", id] as const,
  riskFlag: (id: string) => ["customers", "risk-flag", id] as const,
  notes: (id: string, page: number) => ["customers", "notes", id, { page }] as const,
  allNotes: (id: string) => ["customers", "notes", id] as const,
};

const base = (customerId: string) => `/admin/customers/${encodeURIComponent(customerId)}`;

export interface Restriction {
  id: string;
  type: RestrictionType;
  reason: string;
  caseId: string | null;
  caseNumber: number | null;
  createdAt: string;
  approvedBy: string | null;
  liftedAt: string | null;
  liftedBy: string | null;
  liftReason: string | null;
}

interface RestrictionRow {
  id: string;
  type: RestrictionType;
  reason: string;
  case_id: string | null;
  case_number: number | null;
  created_at: string;
  approved_by_name: string | null;
  lifted_at: string | null;
  lifted_by_name: string | null;
  lift_reason: string | null;
}

const toRestriction = (row: RestrictionRow): Restriction => ({
  id: row.id,
  type: row.type,
  reason: row.reason,
  caseId: row.case_id,
  caseNumber: row.case_number,
  createdAt: row.created_at,
  approvedBy: row.approved_by_name,
  liftedAt: row.lifted_at,
  liftedBy: row.lifted_by_name,
  liftReason: row.lift_reason,
});

export async function getRestrictions(customerId: string) {
  const result = await request<{ active: RestrictionRow | null; history: RestrictionRow[] }>(
    `${base(customerId)}/restrictions`,
  );
  return {
    active: result.active ? toRestriction(result.active) : null,
    history: result.history.map(toRestriction),
  };
}

interface RiskFlagResult {
  level: RiskLevel;
  history: {
    level: RiskLevel;
    reason: string;
    created_at: string;
    set_by_name: string | null;
  }[];
}

export const getRiskFlag = (customerId: string) =>
  request<RiskFlagResult>(`${base(customerId)}/risk-flag`);

export function setRiskFlag(customerId: string, level: RiskLevel, reason: string) {
  return request<RiskFlagResult>(`${base(customerId)}/risk-flag`, {
    method: "POST",
    body: { level, reason },
  });
}

export interface SupportNote {
  id: number;
  body: string;
  author_name: string | null;
  created_at: string;
}

export const NOTES_PER_PAGE = 20;

export const listSupportNotes = (customerId: string, page: number) =>
  request<{ items: SupportNote[]; total: number; page: number; limit: number }>(
    `${base(customerId)}/support-notes`,
    { query: { page, limit: NOTES_PER_PAGE } },
  );

export function addSupportNote(customerId: string, body: string) {
  return request(`${base(customerId)}/support-notes`, { method: "POST", body: { body } });
}
