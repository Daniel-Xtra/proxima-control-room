import { ArrowDownLeft, ArrowUpRight } from "@phosphor-icons/react";
import { useState } from "react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { humanize, NO_VALUE } from "@/shared/lib/format";
import { listTransactions } from "../api/merchantsApi";
import { TransactionBadge } from "../model/badges";
import type { WalletTransaction } from "../model/types";
import { Lines } from "./Lines";

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Money in and out of the business's main account, or of one terminal when `terminalId` is given. */
export function TransactionList({
  businessId,
  terminalId,
}: {
  businessId: string;
  terminalId?: string;
}) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const transactions = useApiQuery(
    ["merchants", "transactions", businessId, terminalId ?? "main", { page, limit }],
    () => listTransactions(businessId, terminalId, page, limit),
    { keepPreviousPage: true },
  );

  return (
    <SectionCard flush>
      <AsyncBody
        query={transactions}
        isEmpty={(data) => data.total === 0}
        emptyTitle={t("merchants.txn.empty")}
        filtered={false}
      >
        {(data) => (
          <DataTable<WalletTransaction>
            storageKey="merchant-transactions"
            caption={t("merchants.tab.transactions")}
            rows={data.items}
            getRowId={(row) => `${row.reference}-${row.direction}-${row.createdAt}`}
            page={page}
            limit={limit}
            total={data.total}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            columns={[
              {
                key: "date",
                header: t("merchants.history.date"),
                cell: (row) => <DateText iso={row.createdAt} />,
              },
              {
                key: "details",
                header: t("merchants.txn.details"),
                cell: (row) => (
                  <Lines
                    main={row.purpose ? sentence(humanize(row.purpose)) : null}
                    sub={row.narration}
                  />
                ),
              },
              {
                key: "direction",
                header: t("merchants.txn.direction"),
                cell: (row) => {
                  const Arrow = row.direction === "credit" ? ArrowDownLeft : ArrowUpRight;
                  return (
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <Arrow aria-hidden="true" size={14} />
                      {t(`merchants.txn.${row.direction}`)}
                    </span>
                  );
                },
              },
              {
                key: "amount",
                header: t("merchants.history.amount"),
                align: "right",
                cell: (row) => <MoneyText kobo={row.amountKobo} />,
              },
              {
                key: "balance",
                header: t("merchants.txn.balanceAfter"),
                align: "right",
                cell: (row) =>
                  row.balanceAfterKobo === null ? (
                    NO_VALUE
                  ) : (
                    <MoneyText kobo={row.balanceAfterKobo} />
                  ),
              },
              {
                key: "status",
                header: t("merchants.col.status"),
                cell: (row) => <TransactionBadge status={row.status} />,
              },
              {
                key: "reference",
                header: t("merchants.history.reference"),
                cell: (row) => <span className="tabular break-all">{row.reference}</span>,
              },
            ]}
          />
        )}
      </AsyncBody>
    </SectionCard>
  );
}
