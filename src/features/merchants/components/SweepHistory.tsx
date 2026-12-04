import { useState } from "react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { NO_VALUE } from "@/shared/lib/format";
import { listSweeps } from "../api/merchantsApi";
import { SweepBadge } from "../model/badges";
import type { Sweep } from "../model/types";
import { Lines } from "./Lines";

export function SweepHistory({ businessId }: { businessId: string }) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const sweeps = useApiQuery(
    ["merchants", "sweeps", businessId, { page, limit }],
    () => listSweeps(businessId, page, limit),
    { keepPreviousPage: true },
  );

  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-sm text-muted-text">{t("merchants.history.note")}</p>
      <SectionCard flush>
        <AsyncBody
          query={sweeps}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("merchants.history.empty")}
          filtered={false}
        >
          {(data) => (
            <DataTable<Sweep>
              storageKey="merchant-sweeps"
              caption={t("merchants.tab.history")}
              rows={data.items}
              getRowId={(sweep) => sweep.reference}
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
                  cell: (s) => <DateText iso={s.createdAt} />,
                },
                {
                  key: "terminal",
                  header: t("merchants.terminal"),
                  cell: (s) => s.terminalName ?? NO_VALUE,
                },
                {
                  key: "destination",
                  header: t("merchants.sweeps.destination"),
                  cell: (s) => <Lines main={s.destinationName} sub={s.destinationNumber} />,
                },
                {
                  key: "amount",
                  header: t("merchants.history.amount"),
                  align: "right",
                  cell: (s) => <MoneyText kobo={s.amountKobo} />,
                },
                {
                  key: "status",
                  header: t("merchants.col.status"),
                  cell: (s) => <SweepBadge status={s.status} />,
                },
                {
                  key: "reference",
                  header: t("merchants.history.reference"),
                  cell: (s) => <span className="tabular break-all">{s.reference}</span>,
                },
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>
    </div>
  );
}
