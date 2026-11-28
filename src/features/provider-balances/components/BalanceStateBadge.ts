import { defineStatusBadge } from "@/shared/components/defineStatusBadge";
import { t } from "@/shared/i18n/t";
import type { BalanceState } from "../api/providerBalancesApi";

export const BalanceStateBadge = defineStatusBadge<BalanceState | "hidden">({
  available: { tone: "success", label: t("providerBalances.state.available") },
  unavailable: { tone: "danger", label: t("providerBalances.state.unavailable") },
  not_configured: { tone: "neutral", label: t("providerBalances.state.not_configured") },
  hidden: { tone: "neutral", label: t("providerBalances.state.hidden") },
});
