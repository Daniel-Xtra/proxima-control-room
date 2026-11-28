import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { getProviderBalances } from "./providerBalancesApi";

export const providerBalanceKeys = { list: ["provider-balances"] as const };

/** Each load asks the providers, so it is not repeated just because the window gets focus. */
export const useProviderBalances = () =>
  useApiQuery(providerBalanceKeys.list, getProviderBalances, {
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
