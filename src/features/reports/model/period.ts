import { t } from "@/shared/i18n/t";

/** Lagos calendar days as YYYY-MM-DD, both included. */
export type Period = { from: string; to: string };

/** The server refuses a longer report. */
export const MAX_REPORT_DAYS = 92;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Why a report cannot be run for these dates, or null when it can. */
export function periodProblem({ from, to }: Period): string | null {
  if (!DAY.test(from) || !DAY.test(to)) return t("reports.period.missing");
  if (from > to) return t("reports.period.order");
  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
  if (!(days >= 1)) return t("reports.period.missing");
  return days > MAX_REPORT_DAYS ? t("reports.period.long", { days: MAX_REPORT_DAYS }) : null;
}
