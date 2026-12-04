import { request } from "@/shared/api/client";
import { fromApiAmount, toApiAmount } from "@/shared/api/money";
import { t } from "@/shared/i18n/t";
import type {
  AccountRequest,
  LimitDiff,
  RequestFilters,
  RequestKind,
  RequestScope,
  RequestStatus,
  RestrictionType,
  StaffAction,
} from "../model/types";

type ApprovalStatus =
  | "PENDING"
  | "APPROVED"
  | "EXECUTING"
  | "EXECUTED"
  | "EXECUTION_FAILED"
  | "REJECTED"
  | "CANCELLED"
  | "EXPIRED";

interface Approval {
  id: string;
  type: string;
  target_id: string;
  payload: {
    daily_limit?: number;
    transaction_limit?: number;
    role_code?: string;
    [key: string]: unknown;
  };
  reason: string;
  status: ApprovalStatus;
  maker_unique_identifier: string;
  maker_name?: string | null;
  checker_unique_identifier: string | null;
  checker_name?: string | null;
  customer_name?: string | null;
  /** The staff member a staff change is about. */
  target_name?: string | null;
  current_limits?: { daily_limit: number; transaction_limit: number } | null;
  decision_reason: string | null;
  decided_at: string | null;
  failure: string | null;
  created_at: string;
}

interface ApprovalPage {
  data: Approval[];
  total: number;
  page: number;
  limit: number;
}

const KIND_TO_TYPE = {
  freeze: "CUSTOMER_FREEZE",
  unfreeze: "CUSTOMER_UNFREEZE",
  limit: "CUSTOMER_LIMIT_CHANGE",
  upgrade: "CUSTOMER_TIER_UPGRADE",
  unlock: "CUSTOMER_UNLOCK_LOGIN",
  password_reset: "CUSTOMER_PASSWORD_RESET",
  reversal: "TXN_REVERSAL",
  refund: "TXN_REFUND",
} as const;

const TYPE_TO_KIND: Record<string, RequestKind> = {
  CUSTOMER_FREEZE: "freeze",
  CUSTOMER_UNFREEZE: "unfreeze",
  CUSTOMER_LIMIT_CHANGE: "limit",
  CUSTOMER_TIER_UPGRADE: "upgrade",
  CUSTOMER_UNLOCK_LOGIN: "unlock",
  CUSTOMER_PASSWORD_RESET: "password_reset",
  TXN_REVERSAL: "reversal",
  TXN_REFUND: "refund",
  STAFF_DISABLE: "staff",
  STAFF_ENABLE: "staff",
  STAFF_ROLE_CHANGE: "staff",
  STAFF_MFA_RESET: "staff",
  STAFF_PASSWORD_RESET: "staff",
  STAFF_SELF_MFA_RESET: "staff",
  STAFF_SELF_PASSWORD_RESET: "staff",
};

const STAFF_ACTION: Record<string, StaffAction> = {
  STAFF_DISABLE: "disable",
  STAFF_ENABLE: "enable",
  STAFF_ROLE_CHANGE: "role",
  STAFF_MFA_RESET: "mfa_reset",
  STAFF_PASSWORD_RESET: "password_reset",
  STAFF_SELF_MFA_RESET: "mfa_reset",
  STAFF_SELF_PASSWORD_RESET: "password_reset",
};

const STATUS: Record<ApprovalStatus, RequestStatus> = {
  PENDING: "pending",
  APPROVED: "approved",
  EXECUTING: "approved",
  EXECUTED: "approved",
  EXECUTION_FAILED: "failed",
  REJECTED: "rejected",
  CANCELLED: "cancelled",
  EXPIRED: "expired",
};

/**
 * Who or what a request is about, in words a person can use. Internal ids are never shown: a
 * request with nothing readable to name (a fee rule, a provider, a broadcast) has no subject.
 */
function subjectOf(a: Approval): string {
  if (a.type === "FAILED_MESSAGE_REPLAY") {
    return t("requests.target.failedJob", { id: a.target_id });
  }
  const name = a.customer_name ?? a.target_name;
  if (name) return name;
  const kind = TYPE_TO_KIND[a.type];
  // A transaction reference is what staff search by, so it stays.
  if (kind === "reversal" || kind === "refund") return a.target_id;
  return kind ? t("common.noName") : "";
}

function toRequest(a: Approval): AccountRequest {
  // Types the UI has no dedicated screen for (fees, tier limits, bulk transfers, broadcasts) still show up.
  const kind = TYPE_TO_KIND[a.type] ?? "other";
  const limits: LimitDiff | undefined =
    kind === "limit" && a.payload.daily_limit !== undefined
      ? {
          currentDailyKobo: a.current_limits ? fromApiAmount(a.current_limits.daily_limit) : null,
          requestedDailyKobo: fromApiAmount(a.payload.daily_limit),
          currentPerTransactionKobo: a.current_limits
            ? fromApiAmount(a.current_limits.transaction_limit)
            : null,
          requestedPerTransactionKobo: fromApiAmount(a.payload.transaction_limit ?? 0),
        }
      : undefined;
  return {
    id: a.id,
    kind,
    type: a.type,
    payload: a.payload ?? {},
    customerId: a.target_id,
    customerName: subjectOf(a),
    ...(STAFF_ACTION[a.type] ? { staffAction: STAFF_ACTION[a.type] } : {}),
    ...(a.payload.role_code ? { roleCode: a.payload.role_code } : {}),
    requestedById: a.maker_unique_identifier,
    requestedBy: a.maker_name ?? t("common.noName"),
    reason: a.reason,
    status: STATUS[a.status],
    createdAt: a.created_at,
    ...(a.checker_unique_identifier ? { decidedBy: a.checker_name ?? t("common.noName") } : {}),
    ...(a.decided_at ? { decidedAt: a.decided_at } : {}),
    ...(a.decision_reason ? { adminComment: a.decision_reason } : {}),
    ...(a.failure ? { failure: a.failure } : {}),
    limits,
  };
}

const PAGE_SIZE = 100;
const MAX_PAGES = 10;

/** Every request in the scope, a page at a time. Status, staff and customer filters apply to the whole set afterwards. */
async function fetchScope(scope: Exclude<RequestScope, "customer">, type?: string) {
  const first = await request<ApprovalPage>("/admin/approvals", {
    query: { scope, type, limit: PAGE_SIZE, page: 1 },
  });
  const last = Math.min(MAX_PAGES, Math.ceil(first.total / PAGE_SIZE));
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, last - 1) }, (_, i) =>
      request<ApprovalPage>("/admin/approvals", {
        query: { scope, type, limit: PAGE_SIZE, page: i + 2 },
      }),
    ),
  );
  return { ...first, data: [first, ...rest].flatMap((page) => page.data) };
}

export async function listRequests(filters: RequestFilters): Promise<AccountRequest[]> {
  // Staff changes span several approval types, so they are narrowed after the fetch.
  const type =
    filters.kind && filters.kind !== "staff" && filters.kind !== "other"
      ? KIND_TO_TYPE[filters.kind]
      : undefined;
  const pages =
    filters.scope === "customer"
      ? await Promise.all([fetchScope("assigned", type), fetchScope("mine", type)])
      : [await fetchScope(filters.scope, type)];
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.data)
    .filter((a) => !seen.has(a.id) && seen.add(a.id))
    .map(toRequest)
    .filter((r) => !filters.kind || r.kind === filters.kind)
    .filter((r) => !filters.customerId || r.customerId === filters.customerId)
    .filter((r) => filters.status === "all" || r.status === filters.status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Pending requests waiting for this admin's decision. */
export async function countPending(): Promise<number> {
  const page = await request<ApprovalPage>("/admin/approvals", {
    query: { scope: "assigned", limit: 1 },
  });
  return page.total;
}

export interface NewRequest {
  kind: Exclude<RequestKind, "staff" | "reversal" | "refund" | "other">;
  customerId: string;
  reason: string;
  limits?: { dailyKobo: number; perTransactionKobo: number };
  /** The risk case this came out of. */
  caseId?: string;
}

const CREATE_PATH: Record<
  Exclude<RequestKind, "staff" | "reversal" | "refund" | "other">,
  string
> = {
  freeze: "freeze-requests",
  unfreeze: "unfreeze-requests",
  limit: "limit-requests",
  upgrade: "tier-upgrade-requests",
  unlock: "unlock-requests",
  password_reset: "password-reset-requests",
};

export function createRequest(input: NewRequest) {
  return request<Approval>(
    `/admin/customers/${encodeURIComponent(input.customerId)}/${CREATE_PATH[input.kind]}`,
    {
      method: "POST",
      headers: { "Idempotency-Key": crypto.randomUUID() },
      body: {
        reason: input.reason,
        ...(input.caseId ? { case_id: input.caseId } : {}),
        ...(input.limits
          ? {
              daily_limit: toApiAmount(input.limits.dailyKobo),
              transaction_limit: toApiAmount(input.limits.perTransactionKobo),
            }
          : {}),
      },
    },
  );
}

export type NewRestrictionRequest = { customerId: string; reason: string } & (
  { mode: "apply"; type: RestrictionType; caseId?: string } | { mode: "lift" }
);

export function createRestrictionRequest(input: NewRestrictionRequest) {
  const path = input.mode === "apply" ? "restriction-requests" : "restriction-lift-requests";
  return request<Approval>(`/admin/customers/${encodeURIComponent(input.customerId)}/${path}`, {
    method: "POST",
    headers: { "Idempotency-Key": crypto.randomUUID() },
    body: {
      reason: input.reason,
      ...(input.mode === "apply"
        ? { type: input.type, ...(input.caseId ? { case_id: input.caseId } : {}) }
        : {}),
    },
  });
}

/** Asks for a failed job to be run again. Nothing is sent until a second person approves. */
export function createReplayRequest(input: { failedJobId: string; reason: string }) {
  return request<Approval>("/admin/approvals", {
    method: "POST",
    headers: { "Idempotency-Key": crypto.randomUUID() },
    body: {
      type: "FAILED_MESSAGE_REPLAY",
      target_id: input.failedJobId,
      reason: input.reason,
    },
  });
}

/** Withdraws a pending request. The server allows this for the person who raised it only. */
export function cancelRequest(input: { id: string; reason: string }) {
  return request<Approval>(`/admin/approvals/${encodeURIComponent(input.id)}/cancel`, {
    method: "POST",
    body: { reason: input.reason },
  });
}

export function decideRequest(input: {
  id: string;
  decision: "approved" | "rejected";
  comment: string;
}) {
  const path = input.decision === "approved" ? "approve" : "reject";
  return request<Approval>(`/admin/approvals/${encodeURIComponent(input.id)}/${path}`, {
    method: "POST",
    body: input.decision === "approved" ? { comment: input.comment } : { reason: input.comment },
  });
}
