import { useNavigate } from "react-router-dom";
import { useCan } from "@/features/auth";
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
import { MaskedValue } from "./MaskedValue";

export function TerminalList({ businessId }: { businessId: string }) {
  const navigate = useNavigate();
  const can = useCan();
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
            // A terminal opens on its transactions, so only staff who may see those get the button.
            onRowOpen={
              can("transaction:view")
                ? (row) => navigate(`/merchants/businesses/${businessId}/terminals/${row.id}`)
                : undefined
            }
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
                cell: (row) => (
                  <div>
                    <MaskedValue
                      target={{ businessId, terminalId: row.id }}
                      field="account_number"
                      label={t("merchants.terminals.account")}
                      masked={row.accountNumber}
                    />
                    {row.bankName ? (
                      <p className="m-0 text-xs text-muted-text">{row.bankName}</p>
                    ) : null}
                  </div>
                ),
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
            ]}
          />
        )}
      </AsyncBody>
    </SectionCard>
  );
}
