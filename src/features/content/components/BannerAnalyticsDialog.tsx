import { useState } from "react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { SimpleTable } from "@/shared/components/SimpleTable";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/Dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/Select";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { formatCount, humanize } from "@/shared/lib/format";
import { getBannerAnalytics, type AnalyticsPeriod, type BannerDay } from "../api/bannersApi";
import type { Banner } from "../model/types";

const PERIODS: AnalyticsPeriod[] = ["7", "30", "all"];

interface Props {
  banner: Banner;
  onClose: () => void;
}

/** How customers have responded to one banner. */
export function BannerAnalyticsDialog({ banner, onClose }: Props) {
  const [period, setPeriod] = useState<AnalyticsPeriod>("30");
  const query = useApiQuery(["banners", "analytics", banner.id, period], () =>
    getBannerAnalytics(banner.id, period),
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t("banners.analytics.title")}</DialogTitle>
          <DialogDescription>{banner.title}</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <Select value={period} onValueChange={(value) => setPeriod(value as AnalyticsPeriod)}>
            <SelectTrigger aria-label={t("banners.analytics.period")} className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`banners.analytics.period.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <AsyncBody query={query} skeletonRows={4}>
            {(data) => (
              <div className="space-y-4">
                <KeyValueList
                  items={[
                    { label: t("banners.col.impressions"), value: formatCount(data.views) },
                    {
                      label: t("banners.analytics.uniqueViewers"),
                      value: formatCount(data.uniqueViewers),
                    },
                    { label: t("banners.analytics.clicks"), value: formatCount(data.clicks) },
                    {
                      label: t("banners.col.ctr"),
                      value:
                        data.views > 0 ? `${data.clickRate.toFixed(1)}%` : t("common.notAvailable"),
                    },
                    ...data.others.map((other) => ({
                      label: humanize(other.type).replace(/^./, (first) => first.toUpperCase()),
                      value: formatCount(other.count),
                    })),
                  ]}
                />
                {data.days.length > 0 ? (
                  <SimpleTable<BannerDay>
                    caption={t("banners.analytics.byDay")}
                    rows={data.days}
                    getRowId={(day) => day.date}
                    columns={[
                      { key: "date", header: t("banners.analytics.date"), cell: (d) => d.date },
                      {
                        key: "views",
                        header: t("banners.col.impressions"),
                        align: "right",
                        cell: (d) => formatCount(d.views),
                      },
                      {
                        key: "clicks",
                        header: t("banners.analytics.clicks"),
                        align: "right",
                        cell: (d) => formatCount(d.clicks),
                      },
                    ]}
                  />
                ) : (
                  <p className="m-0 text-sm text-muted-text">{t("banners.analytics.empty")}</p>
                )}
              </div>
            )}
          </AsyncBody>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
