import { ChartLine } from "@phosphor-icons/react";
import { useState } from "react";
import { EmptyState } from "@/shared/components/EmptyState";
import { KpiStrip, SubStats } from "@/shared/components/KpiStrip";
import { SimpleTable } from "@/shared/components/SimpleTable";
import { TrendChart } from "@/shared/components/TrendChart";
import { t } from "@/shared/i18n/t";
import { dayLabel } from "@/shared/lib/dayLabel";
import { formatCount, humanize } from "@/shared/lib/format";
import type { BannerDay, getBannerAnalytics } from "../api/bannersApi";
import { fillDays } from "../model/analytics";
import { Segmented } from "./Segmented";

type Results = Awaited<ReturnType<typeof getBannerAnalytics>>;
type Metric = "views" | "clicks";

/** The figures for one period: headline counts, the daily trend and the days behind it. */
export function BannerResults({ data }: { data: Results }) {
  const [metric, setMetric] = useState<Metric>("views");
  const series = fillDays(data.days);
  const metricName = {
    views: t("banners.col.impressions"),
    clicks: t("banners.analytics.clicks"),
  };

  return (
    <div className="flex flex-col gap-5">
      <KpiStrip
        columns={4}
        cells={[
          { label: metricName.views, value: formatCount(data.views) },
          {
            label: t("banners.analytics.uniqueViewers"),
            value: formatCount(data.uniqueViewers),
          },
          { label: metricName.clicks, value: formatCount(data.clicks) },
          {
            label: t("banners.col.ctr"),
            value: data.views > 0 ? `${data.clickRate.toFixed(1)}%` : t("common.notAvailable"),
          },
        ]}
      />
      {data.others.length > 0 ? (
        <SubStats
          items={data.others.map((other) => ({
            label: humanize(other.type),
            value: formatCount(other.count),
          }))}
        />
      ) : null}

      {series.length === 0 ? (
        <EmptyState icon={ChartLine} title={t("banners.analytics.empty")} />
      ) : (
        <>
          <section className="card flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="m-0 font-heading text-sm font-semibold text-ink">
                {t(`banners.analytics.trend.${metric}`)}
              </h3>
              <Segmented
                label={t("banners.analytics.metric")}
                value={metric}
                onChange={setMetric}
                options={[
                  { value: "views", text: metricName.views },
                  { value: "clicks", text: metricName.clicks },
                ]}
              />
            </div>
            <TrendChart
              values={series.map((day) => day[metric])}
              labels={series.map((day) => dayLabel(day.date))}
              format={(value) => formatCount(Math.round(value))}
              averageLabel={t("overview.trend.average")}
              summary={t("banners.analytics.summary")}
            />
          </section>
          <SimpleTable<BannerDay>
            caption={t("banners.analytics.byDay")}
            rows={data.days}
            getRowId={(day) => day.date}
            columns={[
              {
                key: "date",
                header: t("banners.analytics.date"),
                cell: (day) => dayLabel(day.date),
              },
              {
                key: "views",
                header: metricName.views,
                align: "right",
                cell: (day) => formatCount(day.views),
              },
              {
                key: "clicks",
                header: metricName.clicks,
                align: "right",
                cell: (day) => formatCount(day.clicks),
              },
            ]}
          />
        </>
      )}
    </div>
  );
}
