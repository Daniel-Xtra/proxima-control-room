import { Link } from "react-router-dom";
import { Can } from "@/features/auth";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { SimpleTable } from "@/shared/components/SimpleTable";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { NO_VALUE } from "@/shared/lib/format";
import { listTerminals } from "../api/merchantsApi";
import { LinkBadge } from "../model/badges";
import type { Terminal } from "../model/types";
import { Lines } from "./Lines";

export function TerminalList({ businessId }: { businessId: string }) {
  const terminals = useApiQuery(["merchants", "terminals", businessId], () =>
    listTerminals(businessId),
  );

  return (
    <SectionCard flush>
      <AsyncBody
        query={terminals}
        isEmpty={(rows) => rows.length === 0}
        emptyTitle={t("merchants.terminals.empty")}
        filtered={false}
      >
        {(rows) => (
          <SimpleTable<Terminal>
            caption={t("merchants.tab.terminals")}
            rows={rows}
            getRowId={(row) => `${row.serialNumber}-${row.linkedAt}`}
            columns={[
              {
                key: "terminal",
                header: t("merchants.terminal"),
                cell: (row) => <Lines main={row.name} sub={row.serialNumber} />,
              },
              {
                key: "device",
                header: t("merchants.terminals.device"),
                cell: (row) =>
                  row.deviceActive === null ? (
                    NO_VALUE
                  ) : (
                    <StatusBadge
                      tone={row.deviceActive ? "success" : "neutral"}
                      label={t(`merchants.link.${row.deviceActive ? "active" : "inactive"}`)}
                    />
                  ),
              },
              {
                key: "link",
                header: t("merchants.terminals.link"),
                cell: (row) => <LinkBadge status={row.linkStatus} />,
              },
              {
                key: "account",
                header: t("merchants.terminals.account"),
                cell: (row) => <Lines main={row.accountNumber} sub={row.bankName} />,
              },
              {
                key: "balance",
                header: t("merchants.balance"),
                align: "right",
                cell: (row) =>
                  row.balanceKobo === null ? NO_VALUE : <MoneyText kobo={row.balanceKobo} />,
              },
              {
                key: "linked",
                header: t("merchants.terminals.linked"),
                cell: (row) => <DateText iso={row.linkedAt} dateOnly />,
              },
              {
                key: "actions",
                header: "",
                alwaysVisible: true,
                align: "right",
                cell: (row) => (
                  <Can permission="transaction:view">
                    <Link
                      to={`/merchants/businesses/${businessId}/terminals/${row.id}`}
                      aria-label={t("merchants.txn.viewFor", {
                        name: row.name ?? row.serialNumber ?? t("merchants.terminal"),
                      })}
                      className="font-medium whitespace-nowrap text-ink underline"
                    >
                      {t("merchants.tab.transactions")}
                    </Link>
                  </Can>
                ),
              },
            ]}
          />
        )}
      </AsyncBody>
    </SectionCard>
  );
}
