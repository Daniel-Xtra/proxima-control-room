import { request } from "@/shared/api/client";
import { fromApiAmount } from "@/shared/api/money";
import { t } from "@/shared/i18n/t";
import type {
  Business,
  BusinessDetail,
  Merchant,
  MerchantFilters,
  MerchantType,
  Sweep,
  Terminal,
  WalletTransaction,
} from "../model/types";

interface MerchantRow {
  unique_identifier: string;
  name: string | null;
  type: MerchantType;
  email: string | null;
  phone_number: string | null;
  is_enabled: boolean;
  business_count: number;
  terminal_count: number;
  created_at: string;
}

interface BusinessRow {
  unique_identifier: string;
  name: string | null;
  category: string | null;
  email: string | null;
  phone_number: string | null;
  verification_status: string | null;
  is_sub_business: boolean;
  parent_name: string | null;
  is_active: boolean;
  created_at: string;
  terminal_count: number;
  main_account: {
    name: string | null;
    account_number: string | null;
    balance: number | null;
  } | null;
}

interface SweepConfigRow {
  terminal_name: string | null;
  is_enabled: boolean;
  frequency: string;
  destination: string;
  day: number | null;
  time: string | null;
  minimum_amount: number | null;
  destination_name: string | null;
  destination_number: string | null;
  last_swept_at: string | null;
}

interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

const optionalKobo = (amount: number | null) => (amount === null ? null : fromApiAmount(amount));

const toMerchant = (row: MerchantRow): Merchant => ({
  id: row.unique_identifier,
  name: row.name ?? t("common.noName"),
  type: row.type,
  email: row.email,
  phone: row.phone_number,
  enabled: row.is_enabled,
  businessCount: row.business_count,
  terminalCount: row.terminal_count,
  joinedAt: row.created_at,
});

const toBusiness = (row: BusinessRow): Business => ({
  id: row.unique_identifier,
  name: row.name ?? t("common.noName"),
  category: row.category,
  email: row.email,
  phone: row.phone_number,
  verificationStatus: row.verification_status ?? "pending",
  parentName: row.parent_name,
  isSubBusiness: row.is_sub_business,
  active: row.is_active,
  createdAt: row.created_at,
  terminalCount: row.terminal_count,
  mainAccount: row.main_account
    ? {
        name: row.main_account.name,
        accountNumber: row.main_account.account_number,
        balanceKobo: optionalKobo(row.main_account.balance),
      }
    : null,
});

export async function listMerchants(filters: MerchantFilters) {
  const result = await request<Page<MerchantRow>>("/admin/merchants", {
    query: { ...filters },
  });
  return { ...result, items: result.items.map(toMerchant) };
}

export async function getMerchant(merchantId: string) {
  const row = await request<MerchantRow & { businesses: BusinessRow[] }>(
    `/admin/merchants/${encodeURIComponent(merchantId)}`,
  );
  return { ...toMerchant(row), businesses: row.businesses.map(toBusiness) };
}

const businessPath = (businessId: string) =>
  `/admin/merchants/businesses/${encodeURIComponent(businessId)}`;

export async function getBusiness(businessId: string): Promise<BusinessDetail> {
  const row = await request<
    BusinessRow & {
      owner: { unique_identifier: string; name: string | null };
      sweep_configs: SweepConfigRow[];
    }
  >(businessPath(businessId));
  return {
    ...toBusiness(row),
    owner: { id: row.owner.unique_identifier, name: row.owner.name ?? t("common.noName") },
    sweepConfigs: row.sweep_configs.map((config) => ({
      terminalName: config.terminal_name,
      enabled: config.is_enabled,
      frequency: config.frequency,
      destination: config.destination,
      day: config.day,
      time: config.time,
      minimumKobo: optionalKobo(config.minimum_amount),
      destinationName: config.destination_name,
      destinationNumber: config.destination_number,
      lastSweptAt: config.last_swept_at,
    })),
  };
}

export async function listTerminals(businessId: string): Promise<Terminal[]> {
  const result = await request<{
    items: {
      unique_identifier: string;
      serial_number: string | null;
      name: string | null;
      device_active: boolean | null;
      link_status: string;
      balance: number | null;
      bank_name: string | null;
      account_number: string | null;
      linked_at: string;
    }[];
  }>(`${businessPath(businessId)}/terminals`);
  return result.items.map((row) => ({
    id: row.unique_identifier,
    serialNumber: row.serial_number,
    name: row.name,
    deviceActive: row.device_active,
    linkStatus: row.link_status,
    balanceKobo: optionalKobo(row.balance),
    bankName: row.bank_name,
    accountNumber: row.account_number,
    linkedAt: row.linked_at,
  }));
}

export async function listTransactions(
  businessId: string,
  terminalId: string | undefined,
  page: number,
  limit: number,
) {
  const owner = terminalId
    ? `${businessPath(businessId)}/terminals/${encodeURIComponent(terminalId)}`
    : businessPath(businessId);
  const result = await request<
    Page<{
      reference: string;
      amount: number;
      txn_type: "credit" | "debit";
      purpose: string | null;
      narration: string | null;
      status: string;
      balance_after: number | null;
      created_at: string;
    }>
  >(`${owner}/transactions`, { query: { page, limit } });
  const items: WalletTransaction[] = result.items.map((row) => ({
    reference: row.reference,
    amountKobo: fromApiAmount(row.amount),
    direction: row.txn_type,
    purpose: row.purpose,
    narration: row.narration,
    status: row.status,
    balanceAfterKobo: optionalKobo(row.balance_after),
    createdAt: row.created_at,
  }));
  return { ...result, items };
}

export async function listSweeps(businessId: string, page: number, limit: number) {
  const result = await request<
    Page<{
      reference: string;
      amount: number;
      status: string;
      terminal_name: string | null;
      destination_name: string | null;
      destination_number: string | null;
      created_at: string;
    }>
  >(`${businessPath(businessId)}/sweeps`, { query: { page, limit } });
  const items: Sweep[] = result.items.map((row) => ({
    reference: row.reference,
    amountKobo: fromApiAmount(row.amount),
    status: row.status,
    terminalName: row.terminal_name,
    destinationName: row.destination_name,
    destinationNumber: row.destination_number,
    createdAt: row.created_at,
  }));
  return { ...result, items };
}

export type UnmaskField = "email" | "phone_number" | "account_number";

export type RevealTarget = { merchantId: string } | { businessId: string; terminalId?: string };

/** Reveals one masked value. The API needs a fresh MFA step-up and a written reason, and audits the access. */
export async function unmask(target: RevealTarget, field: UnmaskField, reason: string) {
  const id = encodeURIComponent;
  let path = "/admin/merchants/";
  if ("merchantId" in target) path += id(target.merchantId);
  else {
    path += `businesses/${id(target.businessId)}`;
    if (target.terminalId) path += `/terminals/${id(target.terminalId)}`;
  }
  // A terminal has only its account number to reveal, so that route takes no field list.
  const terminal = "terminalId" in target && target.terminalId;
  const result = await request<Partial<Record<UnmaskField, string | null>>>(`${path}/unmask`, {
    method: "POST",
    body: terminal ? { reason } : { fields: [field], reason },
  });
  return result[field];
}
