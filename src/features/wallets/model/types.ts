export interface CustomerWallet {
  id: number;
  accountName: string;
  /** Masked by the server. */
  accountNumber: string | null;
  accountType: string;
  customerId: string | null;
  /** Set on business wallets whose owner the merchants area can show. */
  businessId: string | null;
  merchantId: string | null;
  balanceKobo: number;
  ledgerBalanceKobo: number;
  moneyInKobo: number;
  moneyOutKobo: number;
  enabled: boolean;
  lastActivityAt: string | null;
  openProblems: number;
}

export type WalletCheck = "balance" | "money_in";

export interface WalletProblem {
  id: string;
  walletId: number;
  accountName: string;
  accountType: string;
  customerId: string | null;
  /** Set on business wallets whose owner the merchants area can show. */
  businessId: string | null;
  merchantId: string | null;
  check: WalletCheck;
  /** What the wallet's transactions add up to. */
  expectedKobo: number;
  /** What is stored on the wallet. */
  actualKobo: number;
  firstSeenAt: string;
  lastSeenAt: string;
}

export interface WalletFilters {
  search?: string;
  state?: "enabled" | "disabled";
  problemsOnly: boolean;
  page: number;
  limit: number;
}
