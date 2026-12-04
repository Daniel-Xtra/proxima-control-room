import { Link } from "react-router-dom";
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
import { formatCount } from "@/shared/lib/format";
import { listCases, monitoringKeys, type CaseFilters } from "../api/monitoringApi";
import { CASE_STATUS_TONES, CASE_STATUSES, type RiskCase } from "../model/monitoring";

interface Props {
  filters: { cstatus: string; assignee: string; page: string; limit: string };
  onFilter: (patch: Partial<Props["filters"]>) => void;
}

export function CaseList({ filters, onFilter }: Props) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Number(filters.limit) || 10;
  const query: CaseFilters = {
    status:
      filters.cstatus === "active"
        ? "active"
        : CASE_STATUSES.find((status) => status === filters.cstatus),
    mine: filters.assignee === "mine",
    page,
    limit,
  };
  const cases = useApiQuery(monitoringKeys.cases(query), () => listCases(query), {
    keepPreviousPage: true,
  });
  const dirty = filters.cstatus !== "active" || filters.assignee !== "anyone";
  const clear = () => onFilter({ cstatus: "active", assignee: "anyone", page: "1" });

  return (
    <>
      <FilterBar onClear={clear} dirty={dirty}>
        <NativeSelect
          aria-label={t("monitoring.filter.status")}
          className="w-44"
          value={filters.cstatus}
          onChange={(event) => onFilter({ cstatus: event.target.value, page: "1" })}
        >
          <option value="active">{t("monitoring.filter.activeCases")}</option>
          <option value="all">{t("monitoring.filter.allStatuses")}</option>
          {CASE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`monitoring.caseStatus.${status}`)}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect
          aria-label={t("monitoring.filter.assignee")}
          placeholder={t("monitoring.filter.assignee")}
          idleValue="anyone"
          className="w-48"
          value={filters.assignee}
          onChange={(event) => onFilter({ assignee: event.target.value, page: "1" })}
        >
          <option value="anyone">{t("monitoring.filter.anyone")}</option>
          <option value="mine">{t("monitoring.filter.mine")}</option>
        </NativeSelect>
      </FilterBar>

      <SectionCard flush>
        <AsyncBody
          query={cases}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("monitoring.cases.empty")}
          filtered={dirty}
          onClearFilters={clear}
        >
          {(data) => (
            <DataTable<RiskCase>
              storageKey="risk-cases"
              caption={t("monitoring.tab.cases")}
              rows={data.items}
              getRowId={(found) => found.id}
              page={page}
              limit={limit}
              total={data.total}
              onPageChange={(next) => onFilter({ page: String(next) })}
              onLimitChange={(next) => onFilter({ limit: String(next), page: "1" })}
              columns={[
                {
                  key: "title",
                  header: t("monitoring.col.title"),
                  cell: (c) => (
                    <div>
                      <p className="m-0">{c.title}</p>
                      <p className="m-0 text-xs text-muted-text">
                        {t("monitoring.caseRef", { number: c.number })}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "customer",
                  header: t("monitoring.col.customer"),
                  cell: (c) => c.customerName,
                },
                {
                  key: "status",
                  header: t("monitoring.col.status"),
                  cell: (c) => (
                    <StatusBadge
                      tone={CASE_STATUS_TONES[c.status]}
                      label={t(`monitoring.caseStatus.${c.status}`)}
                    />
                  ),
                },
                {
                  key: "assignee",
                  header: t("monitoring.col.assignee"),
                  cell: (c) =>
                    c.assigned ? (
                      (c.assigneeName ?? t("customerTools.unknownStaff"))
                    ) : (
                      <span className="text-muted-text">{t("monitoring.unassigned")}</span>
                    ),
                },
                {
                  key: "alerts",
                  header: t("monitoring.col.alerts"),
                  align: "right",
                  cell: (c) => formatCount(c.alertCount),
                },
                {
                  key: "updated",
                  header: t("monitoring.col.updated"),
                  cell: (c) => <DateText iso={c.updatedAt} />,
                },
                {
                  key: "actions",
                  header: "",
                  alwaysVisible: true,
                  align: "right",
                  cell: (c) => (
                    <Button asChild variant="outline" size="sm">
                      <Link
                        to={`/risk/cases/${c.id}`}
                        aria-label={`${t("monitoring.viewCase")}: ${c.title}`}
                      >
                        {t("monitoring.viewCase")}
                      </Link>
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>
    </>
  );
}
