import { request } from "@/shared/api/client";
import { fromApiAmount } from "@/shared/api/money";
import type { CustomerWallet, WalletCheck, WalletFilters, WalletProblem } from "../model/types";

interface WalletRow {
  id: number;
  account_name: string | null;
  account_number: string | null;
  account_type: string | null;
  customer_id: string | null;
  business_id?: string | null;
  merchant_id?: string | null;
  balance: number;
  ledger_balance: number;
  money_in: number;
  money_out: number;
  is_enabled: boolean;
  last_activity_at: string | null;
  open_breaks: number;
}

export async function listWallets(filters: WalletFilters) {
  const result = await request<{
    items: WalletRow[];
    total: number;
    page: number;
    limit: number;
  }>("/admin/wallets", {
    query: {
      search: filters.search,
      state: filters.state,
      breaks_only: filters.problemsOnly ? "true" : undefined,
      page: filters.page,
      limit: filters.limit,
    },
  });
  const items: CustomerWallet[] = result.items.map((row) => ({
    id: row.id,
    accountName: row.account_name ?? "",
    accountNumber: row.account_number,
    accountType: row.account_type ?? "",
    customerId: row.customer_id,
    businessId: row.business_id ?? null,
    merchantId: row.merchant_id ?? null,
    balanceKobo: fromApiAmount(row.balance),
    ledgerBalanceKobo: fromApiAmount(row.ledger_balance),
    moneyInKobo: fromApiAmount(row.money_in),
    moneyOutKobo: fromApiAmount(row.money_out),
    enabled: row.is_enabled,
    lastActivityAt: row.last_activity_at,
    openProblems: row.open_breaks,
  }));
  return { ...result, items };
}

interface ProblemRow {
  id: string;
  wallet_id: number;
  account_name: string | null;
  account_type: string | null;
  customer_id: string | null;
  business_id?: string | null;
  merchant_id?: string | null;
  check_type: WalletCheck;
  expected: number;
  actual: number;
  first_seen_at: string;
  last_seen_at: string;
}

export async function listWalletProblems(page: number, limit: number) {
  const result = await request<{
    items: ProblemRow[];
    total: number;
    page: number;
    limit: number;
    check: { status: string; last_succeeded_at: string | null };
  }>("/admin/wallets/integrity-breaks", { query: { page, limit } });
  const items: WalletProblem[] = result.items.map((row) => ({
    id: row.id,
    walletId: row.wallet_id,
    accountName: row.account_name ?? "",
    accountType: row.account_type ?? "",
    customerId: row.customer_id,
    businessId: row.business_id ?? null,
    merchantId: row.merchant_id ?? null,
    check: row.check_type,
    expectedKobo: fromApiAmount(row.expected),
    actualKobo: fromApiAmount(row.actual),
    firstSeenAt: row.first_seen_at,
    lastSeenAt: row.last_seen_at,
  }));
  return {
    ...result,
    items,
    check: {
      failed: result.check.status === "failed",
      lastSucceededAt: result.check.last_succeeded_at,
    },
  };
}
