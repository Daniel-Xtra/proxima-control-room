import { useState } from "react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/Dialog";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { getBannerAnalytics, type AnalyticsPeriod } from "../api/bannersApi";
import type { Banner } from "../model/types";
import { BannerResults } from "./BannerResults";
import { Segmented } from "./Segmented";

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
        <DialogBody className="flex flex-col gap-5">
          <div>
            <Segmented
              label={t("banners.analytics.period")}
              value={period}
              onChange={setPeriod}
              options={PERIODS.map((value) => ({
                value,
                text: t(`banners.analytics.period.${value}`),
              }))}
            />
          </div>
          <AsyncBody query={query} skeletonRows={4}>
            {(data) => <BannerResults data={data} />}
          </AsyncBody>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
