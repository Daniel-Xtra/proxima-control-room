import { useState } from "react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { NO_VALUE } from "@/shared/lib/format";
import { listWalletProblems } from "../api/walletsApi";
import type { WalletProblem } from "../model/types";
import { OpenCustomerButton } from "./OpenCustomerButton";

/** Wallets whose stored figures do not match their transactions, as found by the nightly check. */
export function WalletProblems() {
  const [paging, setPaging] = useState({ page: 1, limit: 10 });
  const problems = useApiQuery(
    ["wallets", "problems", paging],
    () => listWalletProblems(paging.page, paging.limit),
    { keepPreviousPage: true },
  );
  const check = problems.data?.check;

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-sm text-muted-text">{t("customerWallets.problems.hint")}</p>
      {check ? (
        <output className="block text-sm text-ink">
          {check.lastSucceededAt ? (
            <>
              {t("customerWallets.problems.lastRun")} <DateText iso={check.lastSucceededAt} />
            </>
          ) : (
            t("customerWallets.problems.neverRun")
          )}
        </output>
      ) : null}
      {check?.failed ? (
        <p role="alert" className="m-0 rounded-md bg-danger-bg p-3 text-sm text-danger-text">
          {t("customerWallets.problems.failed")}
        </p>
      ) : null}

      <SectionCard flush>
        <AsyncBody
          query={problems}
          isEmpty={(data) => data.total === 0}
          // An empty list only means something once the check has run.
          emptyTitle={t(
            check?.lastSucceededAt
              ? "customerWallets.problems.empty"
              : "customerWallets.problems.noResults",
          )}
        >
          {(data) => (
            <DataTable<WalletProblem>
              storageKey="customer-wallet-problems"
              caption={t("customerWallets.tab.checks")}
              rows={data.items}
              getRowId={(problem) => problem.id}
              page={paging.page}
              limit={paging.limit}
              total={data.total}
              onPageChange={(page) => setPaging({ ...paging, page })}
              onLimitChange={(limit) => setPaging({ page: 1, limit })}
              columns={[
                {
                  key: "account",
                  header: t("customerWallets.col.account"),
                  cell: (p) => (
                    <div>
                      <p className="m-0">{p.accountName || NO_VALUE}</p>
                      <p className="m-0 text-xs text-muted-text">
                        {t("customerWallets.walletId", { id: p.walletId })}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "problem",
                  header: t("customerWallets.col.problem"),
                  cell: (p) => t(`customerWallets.problem.${p.check}`),
                },
                {
                  key: "expected",
                  header: t("customerWallets.col.expected"),
                  align: "right",
                  cell: (p) => <MoneyText kobo={p.expectedKobo} />,
                },
                {
                  key: "actual",
                  header: t("customerWallets.col.actual"),
                  align: "right",
                  cell: (p) => <MoneyText kobo={p.actualKobo} />,
                },
                {
                  key: "difference",
                  header: t("customerWallets.col.difference"),
                  align: "right",
                  cell: (p) => <MoneyText kobo={p.actualKobo - p.expectedKobo} />,
                },
                {
                  key: "since",
                  header: t("customerWallets.col.since"),
                  cell: (p) => <DateText iso={p.firstSeenAt} />,
                },
                {
                  key: "actions",
                  header: "",
                  alwaysVisible: true,
                  align: "right",
                  cell: (p) => (
                    <OpenCustomerButton
                      name={p.accountName}
                      accountType={p.accountType}
                      customerId={p.customerId}
                    />
                  ),
                },
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>
    </div>
  );
}
