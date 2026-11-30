import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Can } from "@/features/auth";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import type { StatusTone } from "@/shared/components/statusTones";
import { Timeline } from "@/shared/components/Timeline";
import { Button } from "@/shared/components/ui/Button";
import { Label } from "@/shared/components/ui/Label";
import { NativeSelect } from "@/shared/components/ui/NativeSelect";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import {
  customerToolKeys,
  getRiskFlag,
  RISK_LEVELS,
  setRiskFlag,
  type RiskLevel,
} from "../api/customerToolsApi";
import type { Customer } from "../model/types";

const TONES: Record<RiskLevel, StatusTone> = {
  none: "neutral",
  low: "info",
  medium: "warning",
  high: "danger",
  blocked: "locked",
};

export function RiskFlagCard({ customer }: { customer: Customer }) {
  const queryClient = useQueryClient();
  const flag = useApiQuery(customerToolKeys.riskFlag(customer.id), () => getRiskFlag(customer.id));
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<RiskLevel | "">("");

  return (
    <>
      <SectionCard
        title={t("customerTools.flag.title")}
        description={t("customerTools.flag.hint")}
        actions={
          <Can permission="compliance:manage_risk_level">
            <Button variant="outline" size="sm" disabled={!flag.data} onClick={() => setOpen(true)}>
              {t("customerTools.flag.set")}
            </Button>
          </Can>
        }
      >
        <AsyncBody query={flag} filtered={false} skeletonRows={2}>
          {(data) => (
            <div className="flex flex-col gap-4">
              <StatusBadge
                tone={TONES[data.level]}
                label={t(`customerTools.flag.level.${data.level}`)}
              />
              {data.history.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <h3 className="m-0 text-xs font-medium text-muted-text">
                    {t("customerTools.flag.history")}
                  </h3>
                  <Timeline
                    entries={data.history.map((entry) => ({
                      id: entry.created_at,
                      title: t(`customerTools.flag.level.${entry.level}`),
                      detail: entry.reason,
                      at: entry.created_at,
                      actor: entry.set_by_name ?? t("customerTools.unknownStaff"),
                    }))}
                  />
                </div>
              ) : null}
            </div>
          )}
        </AsyncBody>
      </SectionCard>

      <ActionDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setLevel("");
          setOpen(next);
        }}
        title={t("customerTools.flag.set")}
        description={customer.name}
        impact={t("customerTools.flag.dialog.impact", { name: customer.name })}
        confirmLabel={t("customerTools.flag.set")}
        requireTotp={false}
        blocked={level === ""}
        onConfirm={async ({ reason }) => {
          await setRiskFlag(customer.id, level as RiskLevel, reason.trim());
          await queryClient.invalidateQueries({
            queryKey: customerToolKeys.riskFlag(customer.id),
          });
          return t("customerTools.flag.done");
        }}
      >
        <div>
          <Label htmlFor="risk-level">{t("customerTools.flag.dialog.level")}</Label>
          <NativeSelect
            id="risk-level"
            className="mt-1"
            value={level}
            onChange={(event) => setLevel(event.target.value as RiskLevel | "")}
          >
            <option value="" disabled>
              {t("customerTools.flag.dialog.choose")}
            </option>
            {RISK_LEVELS.filter((option) => option !== flag.data?.level).map((option) => (
              <option key={option} value={option}>
                {t(`customerTools.flag.level.${option}`)}
              </option>
            ))}
          </NativeSelect>
        </div>
      </ActionDialog>
    </>
  );
}
