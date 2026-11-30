import { Link } from "react-router-dom";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { listAlerts, listCases, monitoringKeys } from "../api/monitoringApi";
import { ALERT_STATUS_TONES, CASE_STATUS_TONES, describeAlert } from "../model/monitoring";

/** One customer's latest alerts and their cases, shown on the customer page. */
export function CustomerRiskRecords({ customerId }: { customerId: string }) {
  const filters = { customerId, page: 1, limit: 10 };
  const alerts = useApiQuery(monitoringKeys.alerts(filters), () => listAlerts(filters));
  const cases = useApiQuery(monitoringKeys.cases(filters), () => listCases(filters));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <SectionCard title={t("customerTools.records.alerts")} flush>
        <AsyncBody
          query={alerts}
          filtered={false}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("customerTools.records.noAlerts")}
          skeletonRows={3}
        >
          {(data) => (
            <ul className="m-0 flex list-none flex-col divide-y divide-border-soft p-0">
              {data.items.map((alert) => (
                <li key={alert.id} className="flex flex-col gap-1 px-4 py-3">
                  <p className="m-0 flex flex-wrap items-center justify-between gap-2 text-sm text-ink">
                    {t(`monitoring.rule.${alert.rule}`)}
                    <StatusBadge
                      tone={ALERT_STATUS_TONES[alert.status]}
                      label={t(`monitoring.alertStatus.${alert.status}`)}
                    />
                  </p>
                  <p className="m-0 text-xs text-muted-text">
                    {describeAlert(alert)} · <DateText iso={alert.occurredAt} />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </AsyncBody>
      </SectionCard>

      <SectionCard title={t("customerTools.records.cases")} flush>
        <AsyncBody
          query={cases}
          filtered={false}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("customerTools.records.noCases")}
          skeletonRows={3}
        >
          {(data) => (
            <ul className="m-0 flex list-none flex-col divide-y divide-border-soft p-0">
              {data.items.map((found) => (
                <li key={found.id} className="flex flex-col gap-1 px-4 py-3">
                  <p className="m-0 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <Link className="underline" to={`/risk/cases/${found.id}`}>
                      {found.title}
                    </Link>
                    <StatusBadge
                      tone={CASE_STATUS_TONES[found.status]}
                      label={t(`monitoring.caseStatus.${found.status}`)}
                    />
                  </p>
                  <p className="m-0 text-xs text-muted-text">
                    {t("monitoring.caseRef", { number: found.number })} ·{" "}
                    <DateText iso={found.updatedAt} />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </AsyncBody>
      </SectionCard>
    </div>
  );
}
