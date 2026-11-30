import { useState } from "react";
import { Link } from "react-router-dom";
import { useCan } from "@/features/auth";
import { RequestRestrictionDialog } from "@/features/requests";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { Timeline } from "@/shared/components/Timeline";
import { Button } from "@/shared/components/ui/Button";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { customerToolKeys, getRestrictions } from "../api/customerToolsApi";
import type { Customer } from "../model/types";

export function RestrictionCard({ customer }: { customer: Customer }) {
  const can = useCan();
  const restrictions = useApiQuery(customerToolKeys.restrictions(customer.id), () =>
    getRestrictions(customer.id),
  );
  const [dialog, setDialog] = useState<"apply" | "lift" | null>(null);
  const active = restrictions.data?.active ?? null;

  return (
    <>
      <SectionCard title={t("customerTools.restriction.title")}>
        <AsyncBody query={restrictions} filtered={false} skeletonRows={2}>
          {(data) => {
            const earlier = data.history.filter((entry) => entry.liftedAt !== null);
            return (
              <div className="flex flex-col gap-4">
                {data.active ? (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <StatusBadge
                        tone="warning"
                        label={t(`customerTools.restriction.type.${data.active.type}`)}
                      />
                      <p className="m-0 text-sm text-muted-text">
                        {t(`customerTools.restriction.detail.${data.active.type}`)}
                      </p>
                    </div>
                    <KeyValueList
                      items={[
                        {
                          label: t("customerTools.restriction.since"),
                          value: <DateText iso={data.active.createdAt} />,
                        },
                        {
                          label: t("customerTools.restriction.approvedBy"),
                          value: data.active.approvedBy ?? t("customerTools.unknownStaff"),
                        },
                        {
                          label: t("customerTools.restriction.reason"),
                          value: data.active.reason,
                        },
                        ...(data.active.caseId
                          ? [
                              {
                                label: t("customerTools.restriction.case"),
                                value: can("compliance:view_alerts") ? (
                                  <Link
                                    className="underline"
                                    to={`/risk/cases/${data.active.caseId}`}
                                  >
                                    {t("monitoring.caseRef", {
                                      number: data.active.caseNumber ?? "",
                                    })}
                                  </Link>
                                ) : (
                                  t("monitoring.caseRef", {
                                    number: data.active.caseNumber ?? "",
                                  })
                                ),
                              },
                            ]
                          : []),
                      ]}
                    />
                  </>
                ) : (
                  <p className="m-0 text-sm text-ink">{t("customerTools.restriction.none")}</p>
                )}
                {can("customer:restrict") ? (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => setDialog("apply")}>
                      {t(`customerTools.restriction.${data.active ? "change" : "add"}`)}
                    </Button>
                    {data.active ? (
                      <Button variant="outline" size="sm" onClick={() => setDialog("lift")}>
                        {t("customerTools.restriction.lift")}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
                {earlier.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    <h3 className="m-0 text-xs font-medium text-muted-text">
                      {t("customerTools.restriction.history")}
                    </h3>
                    <Timeline
                      entries={earlier.map((entry) => ({
                        id: entry.id,
                        title: `${t("customerTools.restriction.lifted")}: ${t(`customerTools.restriction.type.${entry.type}`)}`,
                        detail: entry.liftReason,
                        at: entry.liftedAt as string,
                        actor: entry.liftedBy ?? t("customerTools.unknownStaff"),
                      }))}
                    />
                  </div>
                ) : null}
              </div>
            );
          }}
        </AsyncBody>
      </SectionCard>
      <RequestRestrictionDialog
        open={dialog !== null}
        onOpenChange={(next) => !next && setDialog(null)}
        mode={dialog ?? "apply"}
        customer={{ id: customer.id, name: customer.name }}
        current={active?.type ?? null}
      />
    </>
  );
}
