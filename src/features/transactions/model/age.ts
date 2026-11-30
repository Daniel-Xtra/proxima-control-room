import { t } from "@/shared/i18n/t";

/** How long a payment has been waiting, in the largest whole unit that fits. */
export function formatAge(minutes: number): string {
  if (minutes < 60) return t("transactions.queue.minutes", { count: minutes });
  if (minutes < 1440) return t("transactions.queue.hours", { count: Math.floor(minutes / 60) });
  return t("transactions.queue.days", { count: Math.floor(minutes / 1440) });
}
