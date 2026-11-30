import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { SectionCard } from "@/shared/components/SectionCard";
import { SimpleTable, type Column } from "@/shared/components/SimpleTable";
import { StatCard } from "@/shared/components/StatCard";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { messages } from "@/shared/i18n/messages";
import { t, type MessageKey } from "@/shared/i18n/t";
import { formatCount, formatLagos } from "@/shared/lib/format";
import {
  getComplianceReport,
  type ComplianceReportData,
  type ReviewDecisions,
} from "../api/reportsApi";
import { durationLabel } from "../model/labels";
import type { Period } from "../model/period";

type Restriction = ComplianceReportData["restrictions"][number];
type Alert = ComplianceReportData["risk"]["alerts"][number];

const ruleLabel = (rule: string) => {
  const key = `monitoring.rule.${rule}`;
  return key in messages ? t(key as MessageKey) : rule.replace(/_/g, " ");
};

function countColumn<T>(key: string, header: string, pick: (row: T) => number): Column<T> {
  return { key, header, align: "right", cell: (row) => formatCount(pick(row)) };
}

function Stats({ cells }: { cells: { label: string; value: number }[] }) {
  return (
    <dl className="m-0 grid gap-4 sm:grid-cols-3">
      {cells.map((cell) => (
        <div key={cell.label}>
          <dt className="text-xs text-muted-text">{cell.label}</dt>
          <dd className="m-0 mt-1 text-lg font-semibold tabular-nums text-ink">
            {formatCount(cell.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Reviews({ kyb }: { kyb: ComplianceReportData["kyb"] }) {
  const overall = kyb.decisions.find((row) => row.decision === null);
  const rows = kyb.decisions.filter((row) => row.decision !== null);
  const { backlog } = kyb;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t("reports.kyb.decided")} value={formatCount(overall?.count ?? 0)} />
        <StatCard
          label={t("reports.kyb.median")}
          value={durationLabel(overall?.median_hours ?? null)}
          hint={t("reports.kyb.median.hint")}
        />
        <StatCard
          label={t("reports.kyb.waiting")}
          value={formatCount(backlog.documents)}
          hint={t("reports.kyb.waiting.hint", { count: formatCount(backlog.businesses) })}
        />
        <StatCard
          label={t("reports.kyb.overdue", { days: backlog.overdue_after_days })}
          value={formatCount(backlog.overdue)}
          tone={backlog.overdue > 0 ? "warning" : "default"}
          hint={
            backlog.oldest_waiting_since
              ? t("reports.kyb.oldest", { date: formatLagos(backlog.oldest_waiting_since) })
              : undefined
          }
        />
      </div>
      <SectionCard title={t("reports.kyb.title")} description={t("reports.kyb.hint")} flush>
        {rows.length === 0 ? (
          <p className="m-0 p-4 text-sm text-muted-text">{t("reports.kyb.noDecisions")}</p>
        ) : (
          <SimpleTable<ReviewDecisions>
            caption={t("reports.kyb.title")}
            rows={rows}
            getRowId={(row) => String(row.decision)}
            columns={[
              {
                key: "decision",
                header: t("reports.kyb.col.decision"),
                cell: (row) => t(`reports.kyb.decision.${row.decision ?? "approved"}`),
              },
              countColumn("count", t("reports.col.count"), (row) => row.count),
              countColumn("timed", t("reports.kyb.col.timed"), (row) => row.timed),
              {
                key: "median",
                header: t("reports.kyb.col.median"),
                align: "right",
                cell: (row) => durationLabel(row.median_hours),
              },
              {
                key: "p90",
                header: t("reports.kyb.col.p90"),
                align: "right",
                cell: (row) => durationLabel(row.p90_hours),
              },
            ]}
          />
        )}
      </SectionCard>
    </>
  );
}

export function ComplianceReport({ period }: { period: Period }) {
  // Not refetched on its own: every run is written to the audit log.
  const report = useApiQuery(["reports", "compliance", period], () => getComplianceReport(period), {
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });

  return (
    <AsyncBody query={report} filtered={false}>
      {(data) => {
        const { cases, alerts } = data.risk;
        return (
          <div className="flex flex-col gap-4">
            <Reviews kyb={data.kyb} />

            <SectionCard title={t("reports.freezes.title")}>
              <Stats
                cells={[
                  { label: t("reports.freezes.frozen"), value: data.freezes.frozen },
                  { label: t("reports.freezes.unfrozen"), value: data.freezes.unfrozen },
                  { label: t("reports.freezes.now"), value: data.freezes.frozen_now },
                ]}
              />
            </SectionCard>

            <SectionCard title={t("reports.restrictions.title")} flush>
              {data.restrictions.length === 0 ? (
                <p className="m-0 p-4 text-sm text-muted-text">{t("reports.restrictions.empty")}</p>
              ) : (
                <SimpleTable<Restriction>
                  caption={t("reports.restrictions.title")}
                  rows={data.restrictions}
                  getRowId={(row) => row.type}
                  columns={[
                    {
                      key: "type",
                      header: t("reports.col.type"),
                      cell: (row) => t(`customerTools.restriction.type.${row.type}`),
                    },
                    countColumn("applied", t("reports.restrictions.col.applied"), (r) => r.applied),
                    countColumn("lifted", t("reports.restrictions.col.lifted"), (r) => r.lifted),
                    countColumn(
                      "active",
                      t("reports.restrictions.col.active"),
                      (r) => r.active_now,
                    ),
                  ]}
                />
              )}
            </SectionCard>

            <SectionCard title={t("reports.cases.title")}>
              <Stats
                cells={[
                  { label: t("reports.cases.opened"), value: cases.opened },
                  { label: t("reports.cases.escalations"), value: cases.escalations },
                  { label: t("reports.cases.closures"), value: cases.closures },
                ]}
              />
              <p className="m-0 mt-3 text-xs text-muted-text">
                {t("reports.cases.escalations.hint", {
                  count: formatCount(cases.escalated_cases),
                })}
              </p>
              {cases.open_now.length > 0 ? (
                <p className="m-0 mt-3 border-t border-border-soft pt-3 text-sm text-ink">
                  {t("reports.cases.openNow")}:{" "}
                  {cases.open_now
                    .map(
                      (row) =>
                        `${t(`monitoring.caseStatus.${row.status}`)} ${formatCount(row.count)}`,
                    )
                    .join(", ")}
                </p>
              ) : null}
            </SectionCard>

            <SectionCard title={t("reports.alerts.title")} flush>
              {alerts.length === 0 ? (
                <p className="m-0 p-4 text-sm text-muted-text">{t("reports.alerts.empty")}</p>
              ) : (
                <SimpleTable<Alert>
                  caption={t("reports.alerts.title")}
                  rows={alerts}
                  getRowId={(row) => row.rule_code}
                  columns={[
                    {
                      key: "rule",
                      header: t("monitoring.col.rule"),
                      cell: (row) => ruleLabel(row.rule_code),
                    },
                    countColumn("raised", t("reports.alerts.col.raised"), (r) => r.raised),
                    countColumn("dismissed", t("reports.alerts.col.dismissed"), (r) => r.dismissed),
                    countColumn("open", t("reports.alerts.col.open"), (r) => r.open_now),
                  ]}
                />
              )}
            </SectionCard>

            <p className="m-0 text-xs text-muted-text">
              {t("reports.generated")} <DateText iso={data.generated_at} />
            </p>
          </div>
        );
      }}
    </AsyncBody>
  );
}
