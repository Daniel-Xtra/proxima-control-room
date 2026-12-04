import { defineStatusBadge } from "@/shared/components/defineStatusBadge";
import { t } from "@/shared/i18n/t";

export const AccountBadge = defineStatusBadge<"enabled" | "disabled">({
  enabled: { tone: "success", label: t("merchants.state.enabled") },
  disabled: { tone: "neutral", label: t("merchants.state.disabled") },
});

export const VerificationBadge = defineStatusBadge<string>({
  verified: { tone: "success", label: t("merchants.verification.verified") },
  "in-review": { tone: "info", label: t("merchants.verification.inReview") },
  pending: { tone: "warning", label: t("merchants.verification.pending") },
  rejected: { tone: "danger", label: t("merchants.verification.rejected") },
});

export const LinkBadge = defineStatusBadge<string>({
  active: { tone: "success", label: t("merchants.link.active") },
  inactive: { tone: "neutral", label: t("merchants.link.inactive") },
  suspended: { tone: "warning", label: t("merchants.link.suspended") },
});

export const TransactionBadge = defineStatusBadge<string>({
  success: { tone: "success", label: t("merchants.txn.success") },
  pending: { tone: "warning", label: t("merchants.sweep.pending") },
  failed: { tone: "danger", label: t("merchants.sweep.failed") },
});

export const SweepBadge = defineStatusBadge<string>({
  completed: { tone: "success", label: t("merchants.sweep.completed") },
  processing: { tone: "info", label: t("merchants.sweep.processing") },
  pending: { tone: "warning", label: t("merchants.sweep.pending") },
  failed: { tone: "danger", label: t("merchants.sweep.failed") },
});
