import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCan } from "@/features/auth";
import { RequestFreezeDialog, RequestRestrictionDialog } from "@/features/requests";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { PageHeader } from "@/shared/components/PageHeader";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { Timeline } from "@/shared/components/Timeline";
import { Button } from "@/shared/components/ui/Button";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { getCase, listAlerts, monitoringKeys } from "../api/monitoringApi";
import { CaseActionDialog, moveLabel, type CaseAction } from "../components/CaseActionDialog";
import {
  CASE_STATUS_TONES,
  describeAlert,
  SEVERITY_TONES,
  type RiskAlert,
  type RiskCaseDetail,
} from "../model/monitoring";

export function CaseDetailPage() {
  const { id = "" } = useParams();
  const query = useApiQuery(monitoringKeys.case(id), () => getCase(id));
  return <AsyncBody query={query}>{(found) => <CaseDetail found={found} />}</AsyncBody>;
}

function AlertRows({
  alerts,
  action,
}: {
  alerts: RiskAlert[];
  action?: (alert: RiskAlert) => React.ReactNode;
}) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border-soft p-0">
      {alerts.map((alert) => (
        <li key={alert.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-ink">
              {t(`monitoring.rule.${alert.rule}`)}
              <StatusBadge
                tone={SEVERITY_TONES[alert.severity]}
                label={t(`monitoring.severity.${alert.severity}`)}
              />
            </p>
            <p className="m-0 text-xs text-muted-text">
              {describeAlert(alert)} · <DateText iso={alert.occurredAt} />
            </p>
          </div>
          {action?.(alert)}
        </li>
      ))}
    </ul>
  );
}

function CaseDetail({ found }: { found: RiskCaseDetail }) {
  const can = useCan();
  const [action, setAction] = useState<CaseAction | null>(null);
  const [request, setRequest] = useState<"freeze" | "restriction" | null>(null);
  const manage = can("compliance:manage_cases");
  const open = found.status !== "closed";
  const openFilters = {
    status: "open" as const,
    customerId: found.customerId,
    page: 1,
    limit: 50,
  };
  const others = useApiQuery(monitoringKeys.alerts(openFilters), () => listAlerts(openFilters), {
    enabled: manage && open,
  });
  const canFreeze = can("freeze_request:initiate");
  const canRestrict = can("customer:restrict");

  return (
    <>
      <PageHeader
        title={found.title}
        description={`${t("monitoring.caseRef", { number: found.number })} · ${found.customerName}`}
        crumbs={[
          { label: t("nav.group.risk") },
          { label: t("monitoring.title"), to: "/risk/monitoring?tab=cases" },
          { label: t("monitoring.caseRef", { number: found.number }) },
        ]}
        actions={
          can("customer:view") ? (
            <Button asChild variant="outline">
              <Link to={`/customers/${found.customerId}?tab=risk`}>
                {t("monitoring.viewCustomer")}
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-4">
        <SectionCard
          title={t("monitoring.case.details")}
          actions={
            <StatusBadge
              tone={CASE_STATUS_TONES[found.status]}
              label={t(`monitoring.caseStatus.${found.status}`)}
            />
          }
        >
          <KeyValueList
            columns={3}
            items={[
              { label: t("monitoring.col.customer"), value: found.customerName },
              {
                label: t("monitoring.col.assignee"),
                value: found.assigned
                  ? (found.assigneeName ?? t("customerTools.unknownStaff"))
                  : t("monitoring.unassigned"),
              },
              {
                label: t("monitoring.case.openedBy"),
                value: found.createdBy ?? t("customerTools.unknownStaff"),
              },
              { label: t("monitoring.case.openedAt"), value: <DateText iso={found.createdAt} /> },
              { label: t("monitoring.col.updated"), value: <DateText iso={found.updatedAt} /> },
              ...(found.closedAt
                ? [
                    {
                      label: t("monitoring.case.closedAt"),
                      value: <DateText iso={found.closedAt} />,
                    },
                    { label: t("monitoring.case.outcome"), value: found.outcome },
                  ]
                : []),
            ]}
          />
          {manage ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {found.nextStatuses.map((status) => (
                <Button
                  key={status}
                  size="sm"
                  variant="outline"
                  onClick={() => setAction({ kind: "move", status })}
                >
                  {moveLabel(found.status, status)}
                </Button>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAction({ kind: "assign", assignee: "me" })}
              >
                {t("monitoring.case.assignMe")}
              </Button>
              {found.assigned ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAction({ kind: "assign", assignee: "none" })}
                >
                  {t("monitoring.case.unassign")}
                </Button>
              ) : null}
            </div>
          ) : null}
        </SectionCard>

        {open && (canFreeze || canRestrict) ? (
          <SectionCard
            title={t("monitoring.case.actions")}
            description={t("monitoring.case.actionsHint")}
          >
            <div className="flex flex-wrap gap-2">
              {canRestrict ? (
                <Button size="sm" onClick={() => setRequest("restriction")}>
                  {t("customerTools.restriction.add")}
                </Button>
              ) : null}
              {canFreeze ? (
                <Button size="sm" variant="outline" onClick={() => setRequest("freeze")}>
                  {t("customers.action.requestFreeze")}
                </Button>
              ) : null}
            </div>
          </SectionCard>
        ) : null}

        <SectionCard title={t("monitoring.case.alerts")} flush>
          {found.alerts.length > 0 ? (
            <AlertRows alerts={found.alerts} />
          ) : (
            <p className="m-0 px-4 py-3 text-sm text-muted-text">{t("monitoring.case.noAlerts")}</p>
          )}
        </SectionCard>

        {manage && open && others.data && others.data.items.length > 0 ? (
          <SectionCard title={t("monitoring.case.otherAlerts")} flush>
            <AlertRows
              alerts={others.data.items}
              action={(alert) => (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAction({ kind: "addAlert", alert })}
                >
                  {t("monitoring.case.addAlert")}
                </Button>
              )}
            />
          </SectionCard>
        ) : null}

        <SectionCard
          title={t("monitoring.case.history")}
          actions={
            manage ? (
              <Button size="sm" variant="outline" onClick={() => setAction({ kind: "note" })}>
                {t("monitoring.case.addNote")}
              </Button>
            ) : null
          }
        >
          <Timeline
            entries={[...found.notes].reverse().map((note) => ({
              id: String(note.id),
              title: (
                <span className="whitespace-pre-wrap break-words">
                  {t(note.kind === "note" ? "monitoring.case.note" : "monitoring.case.system")}:{" "}
                  {note.body}
                </span>
              ),
              at: note.createdAt,
              actor: note.author ?? t("customerTools.unknownStaff"),
            }))}
          />
        </SectionCard>
      </div>

      <CaseActionDialog found={found} action={action} onClose={() => setAction(null)} />
      <RequestFreezeDialog
        open={request === "freeze"}
        onOpenChange={(next) => !next && setRequest(null)}
        customer={{ id: found.customerId, name: found.customerName, frozen: false }}
        caseId={found.id}
      />
      <RequestRestrictionDialog
        open={request === "restriction"}
        onOpenChange={(next) => !next && setRequest(null)}
        mode="apply"
        customer={{ id: found.customerId, name: found.customerName }}
        current={null}
        caseId={found.id}
      />
    </>
  );
}
