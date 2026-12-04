import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCan } from "@/features/auth";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { FilterBar } from "@/shared/components/FilterBar";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { Button } from "@/shared/components/ui/Button";
import { NativeSelect } from "@/shared/components/ui/NativeSelect";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { listAlerts, monitoringKeys, type AlertFilters } from "../api/monitoringApi";
import {
  ALERT_STATUS_TONES,
  ALERT_STATUSES,
  describeAlert,
  RULE_CODES,
  SEVERITIES,
  SEVERITY_TONES,
  type RiskAlert,
} from "../model/monitoring";
import { DismissAlertDialog, OpenCaseDialog } from "./AlertDialogs";

interface Props {
  filters: { status: string; rule: string; severity: string; page: string; limit: string };
  onFilter: (patch: Partial<Props["filters"]>) => void;
}

const pick = <T extends string>(options: readonly T[], value: string) =>
  options.find((option) => option === value);

export function AlertList({ filters, onFilter }: Props) {
  const can = useCan();
  const navigate = useNavigate();
  const [opening, setOpening] = useState<RiskAlert | null>(null);
  const [dismissing, setDismissing] = useState<RiskAlert | null>(null);
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Number(filters.limit) || 10;
  const query: AlertFilters = {
    status: pick(ALERT_STATUSES, filters.status),
    rule: pick(RULE_CODES, filters.rule),
    severity: pick(SEVERITIES, filters.severity),
    page,
    limit,
  };
  const alerts = useApiQuery(monitoringKeys.alerts(query), () => listAlerts(query), {
    keepPreviousPage: true,
  });
  const dirty = filters.status !== "open" || filters.rule !== "all" || filters.severity !== "all";
  const clear = () => onFilter({ status: "open", rule: "all", severity: "all", page: "1" });

  return (
    <>
      <FilterBar onClear={clear} dirty={dirty}>
        <NativeSelect
          aria-label={t("monitoring.filter.status")}
          placeholder={t("monitoring.filter.status")}
          className="w-44"
          value={filters.status}
          onChange={(event) => onFilter({ status: event.target.value, page: "1" })}
        >
          <option value="all">{t("monitoring.filter.allStatuses")}</option>
          {ALERT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`monitoring.alertStatus.${status}`)}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={t("monitoring.filter.rule")}
          placeholder={t("monitoring.filter.rule")}
          className="w-64"
          value={filters.rule}
          onChange={(event) => onFilter({ rule: event.target.value, page: "1" })}
        >
          <option value="all">{t("monitoring.filter.allRules")}</option>
          {RULE_CODES.map((rule) => (
            <option key={rule} value={rule}>
              {t(`monitoring.rule.${rule}`)}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={t("monitoring.filter.severity")}
          placeholder={t("monitoring.filter.severity")}
          className="w-44"
          value={filters.severity}
          onChange={(event) => onFilter({ severity: event.target.value, page: "1" })}
        >
          <option value="all">{t("monitoring.filter.allSeverities")}</option>
          {SEVERITIES.map((severity) => (
            <option key={severity} value={severity}>
              {t(`monitoring.severity.${severity}`)}
            </option>
          ))}
        </NativeSelect>
      </FilterBar>

      <SectionCard flush>
        <AsyncBody
          query={alerts}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("monitoring.alerts.empty")}
          filtered={dirty}
          onClearFilters={clear}
        >
          {(data) => (
            <DataTable<RiskAlert>
              storageKey="risk-alerts"
              caption={t("monitoring.tab.alerts")}
              rows={data.items}
              getRowId={(alert) => alert.id}
              page={page}
              limit={limit}
              total={data.total}
              onPageChange={(next) => onFilter({ page: String(next) })}
              onLimitChange={(next) => onFilter({ limit: String(next), page: "1" })}
              columns={[
                {
                  key: "when",
                  header: t("monitoring.col.when"),
                  cell: (a) => <DateText iso={a.occurredAt} />,
                },
                {
                  key: "customer",
                  header: t("monitoring.col.customer"),
                  cell: (a) =>
                    can("customer:view") ? (
                      <Link className="underline" to={`/customers/${a.customerId}?tab=risk`}>
                        {a.customerName}
                      </Link>
                    ) : (
                      a.customerName
                    ),
                },
                {
                  key: "what",
                  header: t("monitoring.col.what"),
                  cell: (a) => (
                    <div>
                      <p className="m-0">{t(`monitoring.rule.${a.rule}`)}</p>
                      <p className="m-0 text-xs text-muted-text">{describeAlert(a)}</p>
                    </div>
                  ),
                },
                {
                  key: "severity",
                  header: t("monitoring.col.severity"),
                  cell: (a) => (
                    <StatusBadge
                      tone={SEVERITY_TONES[a.severity]}
                      label={t(`monitoring.severity.${a.severity}`)}
                    />
                  ),
                },
                {
                  key: "status",
                  header: t("monitoring.col.status"),
                  cell: (a) => (
                    <div className="flex flex-col gap-1">
                      <StatusBadge
                        tone={ALERT_STATUS_TONES[a.status]}
                        label={t(`monitoring.alertStatus.${a.status}`)}
                      />
                      {a.status === "dismissed" && a.dismissReason ? (
                        <span className="text-xs text-muted-text">
                          {a.dismissReason}
                          {a.dismissedBy ? ` · ${a.dismissedBy}` : ""}
                        </span>
                      ) : null}
                    </div>
                  ),
                },
                {
                  key: "actions",
                  header: "",
                  alwaysVisible: true,
                  align: "right",
                  cell: (a) => (
                    <div className="flex justify-end gap-2">
                      {a.caseId ? (
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/risk/cases/${a.caseId}`}>
                            {t("monitoring.caseRef", { number: a.caseNumber ?? "" })}
                          </Link>
                        </Button>
                      ) : null}
                      {a.status === "open" && can("compliance:manage_cases") ? (
                        <Button size="sm" onClick={() => setOpening(a)}>
                          {t("monitoring.openCase")}
                        </Button>
                      ) : null}
                      {a.status === "open" && can("compliance:manage_alerts") ? (
                        <Button variant="outline" size="sm" onClick={() => setDismissing(a)}>
                          {t("monitoring.dismiss")}
                        </Button>
                      ) : null}
                    </div>
                  ),
                },
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>

      <OpenCaseDialog
        alert={opening}
        onClose={() => setOpening(null)}
        onOpened={(id) => void navigate(`/risk/cases/${id}`)}
      />
      <DismissAlertDialog alert={dismissing} onClose={() => setDismissing(null)} />
    </>
  );
}
