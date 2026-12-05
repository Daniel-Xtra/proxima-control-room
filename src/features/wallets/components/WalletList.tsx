import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { FilterBar } from "@/shared/components/FilterBar";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { NativeSelect } from "@/shared/components/ui/NativeSelect";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { formatCount, humanize, NO_VALUE } from "@/shared/lib/format";
import { listWallets } from "../api/walletsApi";
import type { CustomerWallet, WalletFilters } from "../model/types";
import { OpenOwnerButton } from "./OpenOwnerButton";

interface Props {
  filters: { q: string; state: string; check: string; page: string; limit: string };
  onFilter: (patch: Partial<Props["filters"]>) => void;
}

export function WalletList({ filters, onFilter }: Props) {
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Number(filters.limit) || 10;
  const search = filters.q.trim();
  const query: WalletFilters = {
    // The server needs three characters before it will search.
    search: search.length >= 3 ? search : undefined,
    state: filters.state === "all" ? undefined : (filters.state as WalletFilters["state"]),
    problemsOnly: filters.check === "problems",
    page,
    limit,
  };
  const wallets = useApiQuery(["wallets", "list", query], () => listWallets(query), {
    keepPreviousPage: true,
  });
  const dirty = filters.q !== "" || filters.state !== "all" || filters.check !== "all";
  const clear = () => onFilter({ q: "", state: "all", check: "all", page: "1" });

  return (
    <>
      <FilterBar
        search={{
          value: filters.q,
          onChange: (q) => onFilter({ q, page: "1" }),
          placeholder: t("customerWallets.search"),
          label: t("customerWallets.search"),
        }}
        onClear={clear}
        dirty={dirty}
      >
        <NativeSelect
          aria-label={t("customerWallets.col.state")}
          placeholder={t("customerWallets.col.state")}
          className="w-48"
          value={filters.state}
          onChange={(event) => onFilter({ state: event.target.value, page: "1" })}
        >
          <option value="all">{t("customerWallets.state.all")}</option>
          <option value="enabled">{t("customerWallets.state.enabled")}</option>
          <option value="disabled">{t("customerWallets.state.disabled")}</option>
        </NativeSelect>
        <NativeSelect
          aria-label={t("customerWallets.col.check")}
          placeholder={t("customerWallets.col.check")}
          className="w-56"
          value={filters.check}
          onChange={(event) => onFilter({ check: event.target.value, page: "1" })}
        >
          <option value="all">{t("customerWallets.check.all")}</option>
          <option value="problems">{t("customerWallets.check.problems")}</option>
        </NativeSelect>
      </FilterBar>

      <SectionCard flush>
        <AsyncBody
          query={wallets}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("customerWallets.empty")}
          filtered={dirty}
          onClearFilters={clear}
        >
          {(data) => (
            <DataTable<CustomerWallet>
              storageKey="customer-wallets"
              caption={t("customerWallets.title")}
              rows={data.items}
              getRowId={(wallet) => String(wallet.id)}
              page={page}
              limit={limit}
              total={data.total}
              onPageChange={(next) => onFilter({ page: String(next) })}
              onLimitChange={(next) => onFilter({ limit: String(next), page: "1" })}
              columns={[
                {
                  key: "account",
                  header: t("customerWallets.col.account"),
                  cell: (w) => (
                    <div>
                      <p className="m-0">{w.accountName || NO_VALUE}</p>
                      <p className="m-0 text-xs text-muted-text">
                        <span className="tabular">{w.accountNumber ?? NO_VALUE}</span>
                        {w.accountType ? ` · ${humanize(w.accountType)}` : ""}
                      </p>
                    </div>
                  ),
                },
                {
                  key: "balance",
                  header: t("customerWallets.col.balance"),
                  align: "right",
                  cell: (w) => <MoneyText kobo={w.balanceKobo} />,
                },
                {
                  key: "ledger",
                  header: t("customerWallets.col.ledger"),
                  align: "right",
                  cell: (w) => <MoneyText kobo={w.ledgerBalanceKobo} />,
                },
                {
                  key: "in",
                  header: t("customerWallets.col.moneyIn"),
                  align: "right",
                  cell: (w) => <MoneyText kobo={w.moneyInKobo} />,
                },
                {
                  key: "out",
                  header: t("customerWallets.col.moneyOut"),
                  align: "right",
                  cell: (w) => <MoneyText kobo={w.moneyOutKobo} />,
                },
                {
                  key: "activity",
                  header: t("customerWallets.col.activity"),
                  cell: (w) => (w.lastActivityAt ? <DateText iso={w.lastActivityAt} /> : NO_VALUE),
                },
                {
                  key: "state",
                  header: t("customerWallets.col.state"),
                  cell: (w) => (
                    <StatusBadge
                      tone={w.enabled ? "success" : "neutral"}
                      label={t(`customerWallets.state.${w.enabled ? "enabled" : "disabled"}`)}
                    />
                  ),
                },
                {
                  key: "check",
                  header: t("customerWallets.col.check"),
                  cell: (w) =>
                    w.openProblems > 0 ? (
                      <StatusBadge
                        tone="warning"
                        label={t("customerWallets.check.count", {
                          count: formatCount(w.openProblems),
                        })}
                      />
                    ) : (
                      <span className="text-muted-text">{t("customerWallets.check.none")}</span>
                    ),
                },
                {
                  key: "actions",
                  header: "",
                  alwaysVisible: true,
                  align: "right",
                  cell: (w) => (
                    <OpenOwnerButton
                      name={w.accountName}
                      accountType={w.accountType}
                      customerId={w.customerId}
                      businessId={w.businessId}
                      merchantId={w.merchantId}
                    />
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
