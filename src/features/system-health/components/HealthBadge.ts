import { defineStatusBadge } from "@/shared/components/defineStatusBadge";
import { t } from "@/shared/i18n/t";

export type HealthState = "healthy" | "unhealthy" | "unreachable" | "checking" | "unchecked";

export const HealthBadge = defineStatusBadge<HealthState>({
  healthy: { tone: "success", label: t("health.state.healthy") },
  unhealthy: { tone: "danger", label: t("health.state.unhealthy") },
  unreachable: { tone: "danger", label: t("health.state.unreachable") },
  checking: { tone: "info", label: t("health.state.checking") },
  unchecked: { tone: "neutral", label: t("health.state.unchecked") },
});
