import { request } from "@/shared/api/client";

export type BalanceState = "available" | "unavailable" | "not_configured";

export interface ProviderBalance {
  id: string;
  name: string;
  state: BalanceState;
  accountName: string | null;
  /** The server masks the number before sending it. */
  accountNumber: string | null;
  balanceKobo: number | null;
  providerUpdatedAt: string | null;
  checkedAt: string;
  error: string | null;
}

interface BalanceRow {
  provider: string;
  name: string;
  state: BalanceState;
  account_name: string | null;
  account_number: string | null;
  balance_kobo: number | null;
  provider_updated_at: string | null;
  checked_at: string;
  error: string | null;
}

export async function getProviderBalances(): Promise<ProviderBalance[]> {
  const rows = await request<BalanceRow[]>("/admin/provider-balances");
  return rows.map((row) => ({
    id: row.provider,
    name: row.name,
    state: row.state,
    accountName: row.account_name,
    accountNumber: row.account_number,
    balanceKobo: row.balance_kobo,
    providerUpdatedAt: row.provider_updated_at,
    checkedAt: row.checked_at,
    error: row.error,
  }));
}
