import { request } from "@/shared/api/client";

export type BalanceState = "available" | "unavailable" | "not_configured";

/** What can be shown without a code: which providers there are. */
export interface BalanceProvider {
  id: string;
  name: string;
  configured: boolean;
}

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

export interface RevealedBalances {
  /** How long the figures may stay on screen. */
  visibleForSeconds: number;
  balances: ProviderBalance[];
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

export async function getBalanceProviders(): Promise<BalanceProvider[]> {
  const rows = await request<{ provider: string; name: string; configured: boolean }[]>(
    "/admin/provider-balances",
  );
  return rows.map(({ provider, name, configured }) => ({ id: provider, name, configured }));
}

/** The server only sends figures in reply to a fresh authenticator code. */
export async function revealProviderBalances(code: string): Promise<RevealedBalances> {
  const result = await request<{ visible_for_seconds: number; balances: BalanceRow[] }>(
    "/admin/provider-balances/reveal",
    { method: "POST", body: { code } },
  );
  return {
    visibleForSeconds: result.visible_for_seconds,
    balances: result.balances.map((row) => ({
      id: row.provider,
      name: row.name,
      state: row.state,
      accountName: row.account_name,
      accountNumber: row.account_number,
      balanceKobo: row.balance_kobo,
      providerUpdatedAt: row.provider_updated_at,
      checkedAt: row.checked_at,
      error: row.error,
    })),
  };
}
