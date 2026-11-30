import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { SectionCard } from "@/shared/components/SectionCard";
import { SimpleTable } from "@/shared/components/SimpleTable";
import { StatCard } from "@/shared/components/StatCard";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { formatCount, formatKobo } from "@/shared/lib/format";
import { purposeLabel } from "@/shared/lib/purposeLabel";
import {
  getFinanceReport,
  type Charge,
  type Reversal,
  type Total,
  type Volume,
} from "../api/reportsApi";
import { chargeLabel, reversedLabel } from "../model/labels";
import type { Period } from "../model/period";

const sum = <T,>(rows: T[], pick: (row: T) => number) =>
  rows.reduce((total, row) => total + pick(row), 0);

const items = (count: number) => t("reports.finance.items", { count: formatCount(count) });

const countAndAmount = ({ count, amountKobo }: Total) =>
  count === 0
    ? formatCount(0)
    : t("reports.countAndAmount", { count: formatCount(count), amount: formatKobo(amountKobo) });

export function FinanceReport({ period }: { period: Period }) {
  // Not refetched on its own: every run reads the ledger and is written to the audit log.
  const report = useApiQuery(["reports", "finance", period], () => getFinanceReport(period), {
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });

  return (
    <AsyncBody
      query={report}
      isEmpty={(data) => data.volumes.length === 0}
      emptyTitle={t("reports.finance.empty")}
      filtered={false}
    >
      {(data) => (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label={t("reports.finance.feeIncome")}
              value={formatKobo(sum(data.fees, (fee) => fee.netKobo))}
              hint={items(sum(data.fees, (fee) => fee.collected.count))}
            />
            <StatCard
              label={t("reports.finance.stampDuty")}
              value={formatKobo(data.stampDuty?.netKobo ?? 0)}
              hint={t("reports.finance.stampDuty.hint")}
            />
            <StatCard
              label={t("reports.finance.refunds")}
              value={formatKobo(data.refunds.amountKobo)}
              hint={items(data.refunds.count)}
            />
            <StatCard
              label={t("reports.finance.reversals")}
              value={formatKobo(sum(data.reversals, (reversal) => reversal.amountKobo))}
              hint={items(sum(data.reversals, (reversal) => reversal.count))}
            />
          </div>

          <SectionCard
            title={t("reports.finance.volumes")}
            description={t("reports.finance.volumes.hint")}
            flush
          >
            <SimpleTable<Volume>
              caption={t("reports.finance.volumes")}
              rows={data.volumes}
              getRowId={(row) => `${row.purpose}:${row.direction}`}
              columns={[
                {
                  key: "type",
                  header: t("reports.col.type"),
                  cell: (row) => purposeLabel(row.purpose),
                  sortValue: (row) => purposeLabel(row.purpose),
                },
                {
                  key: "direction",
                  header: t("reports.col.direction"),
                  cell: (row) => t(`reports.direction.${row.direction}`),
                },
                {
                  key: "successCount",
                  header: t("reports.col.successCount"),
                  align: "right",
                  cell: (row) => formatCount(row.success.count),
                  sortValue: (row) => row.success.count,
                },
                {
                  key: "successAmount",
                  header: t("reports.col.successAmount"),
                  align: "right",
                  cell: (row) => formatKobo(row.success.amountKobo),
                  sortValue: (row) => row.success.amountKobo,
                },
                {
                  key: "pending",
                  header: t("reports.col.pending"),
                  align: "right",
                  cell: (row) => countAndAmount(row.pending),
                },
                {
                  key: "failed",
                  header: t("reports.col.failed"),
                  align: "right",
                  cell: (row) => countAndAmount(row.failed),
                },
              ]}
            />
          </SectionCard>

          <SectionCard
            title={t("reports.finance.fees")}
            description={t("reports.finance.fees.hint")}
            flush
          >
            {data.fees.length === 0 ? (
              <p className="m-0 p-4 text-sm text-muted-text">{t("reports.finance.fees.empty")}</p>
            ) : (
              <SimpleTable<Charge>
                caption={t("reports.finance.fees")}
                rows={data.fees}
                getRowId={(row) => row.purpose}
                columns={[
                  {
                    key: "charge",
                    header: t("reports.col.charge"),
                    cell: (row) => chargeLabel(row.purpose),
                  },
                  {
                    key: "count",
                    header: t("reports.col.count"),
                    align: "right",
                    cell: (row) => formatCount(row.collected.count),
                  },
                  {
                    key: "collected",
                    header: t("reports.col.collected"),
                    align: "right",
                    cell: (row) => formatKobo(row.collected.amountKobo),
                  },
                  {
                    key: "reversed",
                    header: t("reports.col.reversed"),
                    align: "right",
                    cell: (row) => countAndAmount(row.reversed),
                  },
                  {
                    key: "net",
                    header: t("reports.col.net"),
                    align: "right",
                    cell: (row) => formatKobo(row.netKobo),
                  },
                ]}
              />
            )}
          </SectionCard>

          <SectionCard title={t("reports.finance.reversalsTable")} flush>
            {data.reversals.length === 0 ? (
              <p className="m-0 p-4 text-sm text-muted-text">
                {t("reports.finance.reversals.empty")}
              </p>
            ) : (
              <SimpleTable<Reversal>
                caption={t("reports.finance.reversalsTable")}
                rows={data.reversals}
                getRowId={(row) => `${row.originalPurpose}:${row.direction}`}
                columns={[
                  {
                    key: "type",
                    header: t("reports.col.type"),
                    cell: (row) => reversedLabel(row.originalPurpose),
                  },
                  {
                    key: "direction",
                    header: t("reports.col.direction"),
                    cell: (row) => t(`reports.direction.${row.direction}`),
                  },
                  {
                    key: "count",
                    header: t("reports.col.count"),
                    align: "right",
                    cell: (row) => formatCount(row.count),
                  },
                  {
                    key: "amount",
                    header: t("reports.col.amount"),
                    align: "right",
                    cell: (row) => formatKobo(row.amountKobo),
                  },
                ]}
              />
            )}
          </SectionCard>

          <p className="m-0 text-xs text-muted-text">
            {t("reports.finance.limits")} {t("reports.generated")}{" "}
            <DateText iso={data.generatedAt} />
          </p>
        </div>
      )}
    </AsyncBody>
  );
}
