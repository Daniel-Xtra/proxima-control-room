export type MerchantType = "merchant" | "agent";

export interface MerchantFilters {
  search?: string;
  type?: MerchantType;
  status?: "enabled" | "disabled";
  page: number;
  limit: number;
}

/** Contact details and account numbers arrive masked from the server. */
export interface Merchant {
  id: string;
  name: string;
  type: MerchantType;
  email: string | null;
  phone: string | null;
  enabled: boolean;
  businessCount: number;
  terminalCount: number;
  joinedAt: string;
}

export interface Business {
  id: string;
  name: string;
  category: string | null;
  email: string | null;
  phone: string | null;
  verificationStatus: string;
  parentName: string | null;
  isSubBusiness: boolean;
  active: boolean;
  createdAt: string;
  terminalCount: number;
  mainAccount: {
    name: string | null;
    accountNumber: string | null;
    balanceKobo: number | null;
  } | null;
}

export interface SweepConfig {
  /** Set when the setting belongs to one terminal rather than the whole business. */
  terminalName: string | null;
  enabled: boolean;
  frequency: string;
  destination: string;
  day: number | null;
  time: string | null;
  minimumKobo: number | null;
  destinationName: string | null;
  destinationNumber: string | null;
  lastSweptAt: string | null;
}

export interface BusinessDetail extends Business {
  owner: { id: string; name: string };
  sweepConfigs: SweepConfig[];
}

export interface Terminal {
  id: string;
  serialNumber: string | null;
  name: string | null;
  deviceActive: boolean | null;
  linkStatus: string;
  balanceKobo: number | null;
  bankName: string | null;
  accountNumber: string | null;
  linkedAt: string;
}

export interface WalletTransaction {
  reference: string;
  amountKobo: number;
  direction: "credit" | "debit";
  purpose: string | null;
  narration: string | null;
  status: string;
  balanceAfterKobo: number | null;
  createdAt: string;
}

export interface Sweep {
  reference: string;
  amountKobo: number;
  status: string;
  terminalName: string | null;
  destinationName: string | null;
  destinationNumber: string | null;
  createdAt: string;
}
