import type { BannerDay } from "../api/bannersApi";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Oldest first, with the quiet days between the first and last put back as zeros. The server
 * lists only days with activity, and a chart drawn from those alone would hide the gaps.
 */
export function fillDays(days: BannerDay[]): BannerDay[] {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const dates = [...byDate.keys()].sort();
  const first = Date.parse(dates[0] ?? "");
  const last = Date.parse(dates.at(-1) ?? "");
  if (Number.isNaN(first) || Number.isNaN(last)) return [];
  return Array.from({ length: Math.round((last - first) / DAY_MS) + 1 }, (_, index) => {
    const date = new Date(first + index * DAY_MS).toISOString().slice(0, 10);
    return byDate.get(date) ?? { date, views: 0, clicks: 0 };
  });
}
