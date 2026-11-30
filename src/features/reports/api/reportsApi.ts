import { request } from "@/shared/api/client";
import { fromApiAmount } from "@/shared/api/money";
import type { Period } from "../model/period";

export interface Total {
  count: number;
  amountKobo: number;
}

export type Direction = "credit" | "debit";

export interface Volume {
  purpose: string;
  direction: Direction;
  success: Total;
  pending: Total;
  failed: Total;
}

/** A fee, or stamp duty: what was taken, what was given back, and the difference. */
export interface Charge {
  purpose: string;
  collected: Total;
  reversed: Total;
  netKobo: number;
}

export interface Reversal extends Total {
  originalPurpose: string | null;
  direction: Direction;
}

interface TotalRow {
  count: number;
  amount: number;
}

interface ChargeRow {
  purpose: string;
  collected: TotalRow;
  reversed: TotalRow;
  net: number;
}

const toTotal = (row: TotalRow): Total => ({
  count: row.count,
  amountKobo: fromApiAmount(row.amount),
});

const toCharge = (row: ChargeRow): Charge => ({
  purpose: row.purpose,
  collected: toTotal(row.collected),
  reversed: toTotal(row.reversed),
  netKobo: fromApiAmount(row.net),
});

export async function getFinanceReport(period: Period) {
  const data = await request<{
    generated_at: string;
    volumes: {
      purpose: string;
      direction: Direction;
      success: TotalRow;
      pending: TotalRow;
      failed: TotalRow;
    }[];
    fees: ChargeRow[];
    stamp_duty: ChargeRow | null;
    refunds: TotalRow;
    reversals: (TotalRow & { original_purpose: string | null; direction: Direction })[];
  }>("/admin/reports/finance", { query: { ...period } });
  return {
    generatedAt: data.generated_at,
    volumes: data.volumes.map((row): Volume => ({
      purpose: row.purpose,
      direction: row.direction,
      success: toTotal(row.success),
      pending: toTotal(row.pending),
      failed: toTotal(row.failed),
    })),
    fees: data.fees.map(toCharge),
    stampDuty: data.stamp_duty ? toCharge(data.stamp_duty) : null,
    refunds: toTotal(data.refunds),
    reversals: data.reversals.map((row): Reversal => ({
      ...toTotal(row),
      originalPurpose: row.original_purpose,
      direction: row.direction,
    })),
  };
}

export interface ReviewDecisions {
  /** Null on the row that covers approvals and rejections together. */
  decision: "approved" | "rejected" | null;
  count: number;
  timed: number;
  median_hours: number | null;
  p90_hours: number | null;
}

export interface ComplianceReportData {
  generated_at: string;
  kyb: {
    decisions: ReviewDecisions[];
    backlog: {
      documents: number;
      businesses: number;
      overdue: number;
      oldest_waiting_since: string | null;
      overdue_after_days: number;
    };
  };
  freezes: { frozen: number; unfrozen: number; frozen_now: number };
  restrictions: {
    type: "debit_only" | "credit_only" | "full";
    applied: number;
    lifted: number;
    active_now: number;
  }[];
  risk: {
    alerts: { rule_code: string; raised: number; dismissed: number; open_now: number }[];
    cases: {
      opened: number;
      escalations: number;
      escalated_cases: number;
      closures: number;
      open_now: { status: "open" | "investigating" | "escalated"; count: number }[];
    };
  };
}

export const getComplianceReport = (period: Period) =>
  request<ComplianceReportData>("/admin/reports/compliance", { query: { ...period } });
