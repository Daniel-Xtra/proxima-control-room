import { ArrowsClockwise, MagnifyingGlass } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useCan } from "@/features/auth";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatCard } from "@/shared/components/StatCard";
import { Button } from "@/shared/components/ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/shared/components/ui/Select";
import { FilterValue } from "@/shared/components/ui/FilterValue";
import { t } from "@/shared/i18n/t";
import { formatCount, humanize } from "@/shared/lib/format";
import { transactionKeys, useTransactionQueue } from "../api/queries";
import { requeryTransaction } from "../api/transactionsApi";
import { AGE_BUCKETS, type QueueFilters, type QueueItem, type QueueName } from "../model/types";
import { formatAge } from "../model/age";

const START: QueueFilters = { kind: "all", age: "all", days: "30", page: 1, limit: 10 };

interface Props {
  queue: QueueName;
  /** Shows the reference in the full list, where a reversal or refund can be requested. */
  onFind: (reference: string) => void;
}

/** Payments that need attention, oldest first: still pending, or failed with the customer's money not returned. */
export function TransactionQueuePanel({ queue, onFind }: Props) {
  const can = useCan();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<QueueFilters>(START);
  const [checking, setChecking] = useState<QueueItem | null>(null);
  const result = useTransactionQueue(queue, filters);
  const pending = queue === "pending";
  // Changing what is listed starts again from the first page.
  const narrow = (patch: Partial<QueueFilters>) => setFilters({ ...filters, ...patch, page: 1 });
  const filtered = filters.kind !== "all" || filters.age !== "all";

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-sm text-muted-text">
        {t(pending ? "transactions.queue.pending.hint" : "transactions.queue.unreversed.hint")}
      </p>

      {pending && result.data?.ages ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {AGE_BUCKETS.map((bucket) => (
            <StatCard
              key={bucket}
              label={t(`transactions.queue.age.${bucket}`)}
              value={formatCount(result.data?.ages?.[bucket] ?? 0)}
              tone={bucket === "over_24h" && result.data?.ages?.[bucket] ? "warning" : "default"}
            />
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Choice
          label={t("transactions.queue.filter.kind")}
          value={filters.kind}
          onChange={(kind) => narrow({ kind: kind as QueueFilters["kind"] })}
          options={[
            ["all", t("transactions.queue.kind.all")],
            ["bank_transfer", t("transactions.queue.kind.bank_transfer")],
            ["bill_payment", t("transactions.queue.kind.bill_payment")],
          ]}
        />
        <Choice
          label={t("transactions.queue.filter.age")}
          value={filters.age}
          onChange={(age) => narrow({ age: age as QueueFilters["age"] })}
          options={[
            ["all", t("transactions.queue.age.all")],
            ...AGE_BUCKETS.map((b) => [b, t(`transactions.queue.age.${b}`)] as [string, string]),
          ]}
        />
        {pending ? null : (
          <Choice
            label={t("transactions.filter.range")}
            value={filters.days}
            onChange={(days) => narrow({ days })}
            options={[
              ["7", t("range.7d")],
              ["30", t("range.30d")],
              ["90", t("range.90d")],
            ]}
          />
        )}
      </div>

      <SectionCard flush>
        <AsyncBody
          query={result}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t(
            pending ? "transactions.queue.pending.empty" : "transactions.queue.unreversed.empty",
          )}
          filtered={filtered}
          onClearFilters={() => narrow({ kind: "all", age: "all" })}
        >
          {(data) => (
            <DataTable<QueueItem>
              caption={t(
                pending ? "transactions.queue.tab.pending" : "transactions.queue.tab.unreversed",
              )}
              rows={data.items}
              getRowId={(row) => `${row.kind}:${row.reference}`}
              page={data.page}
              limit={data.limit}
              total={data.total}
              onPageChange={(page) => setFilters({ ...filters, page })}
              onLimitChange={(limit) => narrow({ limit })}
              storageKey={`transaction-queue-${queue}`}
              columns={[
                {
                  key: "ref",
                  header: t("transactions.col.reference"),
                  cell: (r) => <span className="tabular">{r.reference}</span>,
                },
                {
                  key: "type",
                  header: t("transactions.queue.filter.kind"),
                  cell: (r) => (
                    <div>
                      <p className="m-0">{t(`transactions.queue.kind.${r.kind}`)}</p>
                      <p className="m-0 text-xs text-muted-text">
                        {[humanize(r.target), r.account].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "amount",
                  header: t("transactions.col.amount"),
                  align: "right",
                  cell: (r) => <MoneyText kobo={r.amountKobo} />,
                },
                {
                  key: "provider",
                  header: t("transactions.detail.provider"),
                  cell: (r) => (
                    <div>
                      <p className="m-0">{humanize(r.processor) || t("common.notAvailable")}</p>
                      {r.message ? (
                        <p className="m-0 text-xs text-muted-text">{r.message}</p>
                      ) : null}
                    </div>
                  ),
                },
                {
                  key: "age",
                  header: t("transactions.queue.col.waiting"),
                  align: "right",
                  cell: (r) => formatAge(r.ageMinutes),
                },
                {
                  key: "date",
                  header: t("transactions.col.date"),
                  cell: (r) => <DateText iso={r.createdAt} />,
                },
                {
                  key: "actions",
                  header: "",
                  align: "right",
                  cell: (r) => (
                    <span className="inline-flex gap-1">
                      {pending && r.canRequery && can("transaction:requery") ? (
                        <Button
                          variant="ghost"
                          size="icon-lg"
                          aria-label={t("transactions.queue.requeryNamed", {
                            reference: r.reference,
                          })}
                          title={t("transactions.action.requery")}
                          onClick={() => setChecking(r)}
                        >
                          <ArrowsClockwise aria-hidden="true" />
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="icon-lg"
                        aria-label={t("transactions.queue.findNamed", { reference: r.reference })}
                        title={t("transactions.queue.find")}
                        onClick={() => onFind(r.reference)}
                      >
                        <MagnifyingGlass aria-hidden="true" />
                      </Button>
                    </span>
                  ),
                },
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>

      <ActionDialog
        open={checking !== null}
        onOpenChange={(open) => !open && setChecking(null)}
        title={t("transactions.action.requery")}
        description={checking?.reference}
        impact={t("transactions.requery.impact")}
        confirmLabel={t("transactions.action.requery")}
        requireReason={false}
        onConfirm={async () => {
          if (!checking) return "";
          const outcome = await requeryTransaction(checking.kind, checking.reference);
          await queryClient.invalidateQueries({ queryKey: transactionKeys.all });
          return outcome.skipped_terminal
            ? t("transactions.requery.final")
            : t("transactions.requery.done");
        }}
      />
    </div>
  );
}

function Choice({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="w-48">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="w-full">
          <FilterValue idle={value === "all"} placeholder={label} />
        </SelectTrigger>
        <SelectContent>
          {options.map(([id, text]) => (
            <SelectItem key={id} value={id}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
