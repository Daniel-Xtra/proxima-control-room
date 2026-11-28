import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { getBalanceProviders } from "./providerBalancesApi";

export const providerBalanceKeys = { providers: ["provider-balances", "providers"] as const };

/** The balances themselves are never cached: see useRevealedBalances. */
export const useBalanceProviders = () =>
  useApiQuery(providerBalanceKeys.providers, getBalanceProviders);
