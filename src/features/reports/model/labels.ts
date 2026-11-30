import { t } from "@/shared/i18n/t";
import { formatCount, NO_VALUE } from "@/shared/lib/format";
import { purposeLabel } from "@/shared/lib/purposeLabel";

/** What a fee was charged on: `transaction_fee_bank_transfer` reads as the bank transfer it came from. */
export function chargeLabel(purpose: string) {
  const on = purpose.replace(/^transaction_fee_?/, "");
  return on ? purposeLabel(on) : t("reports.fee.general");
}

export function reversedLabel(purpose: string | null) {
  return purpose ? purposeLabel(purpose) : t("reports.purpose.unknown");
}

/** Hours up to two days, then days. */
export function durationLabel(hours: number | null) {
  if (hours === null) return NO_VALUE;
  return hours < 48
    ? t("reports.hours", { count: formatCount(hours) })
    : t("reports.days", { count: formatCount(Math.round((hours / 24) * 10) / 10) });
}
