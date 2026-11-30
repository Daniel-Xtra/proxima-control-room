import { useApiQuery } from "@/shared/hooks/useApiQuery";
import type { QueueFilters, QueueName, TransactionFilters } from "../model/types";
import {
  getTransactionDetail,
  getTransactionQueue,
  getTransactionSummary,
  listTransactions,
} from "./transactionsApi";

export const transactionKeys = {
  all: ["transactions"] as const,
  list: (filters: TransactionFilters) => ["transactions", "list", filters] as const,
  detail: (reference: string) => ["transactions", "detail", reference] as const,
};

export function useTransactions(filters: TransactionFilters) {
  return useApiQuery(transactionKeys.list(filters), () => listTransactions(filters), {
    keepPreviousPage: true,
  });
}

/** Refreshed every minute, since payments leave these queues as providers answer. */
export function useTransactionQueue(queue: QueueName, filters: QueueFilters) {
  return useApiQuery(
    ["transactions", "queue", queue, filters] as const,
    () => getTransactionQueue(queue, filters),
    { keepPreviousPage: true, refetchInterval: 60_000 },
  );
}

export function useTransactionSummary(from: string, to: string) {
  return useApiQuery(
    ["transactions", "summary", from, to] as const,
    () => getTransactionSummary(from, to),
    { placeholderData: (previous) => previous },
  );
}

export function useTransactionDetail(reference: string | null) {
  return useApiQuery(
    transactionKeys.detail(reference ?? ""),
    () => getTransactionDetail(reference ?? ""),
    { enabled: reference !== null },
  );
}
