import { DateText } from "@/shared/components/DateText";
import { FitText } from "@/shared/components/FitText";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { t } from "@/shared/i18n/t";
import { formatKobo, NO_VALUE } from "@/shared/lib/format";
import type { ProviderBalance } from "../api/providerBalancesApi";
import { BalanceStateBadge } from "./BalanceStateBadge";

export function ProviderBalanceCard({ balance }: { balance: ProviderBalance }) {
  return (
    <article className="card flex min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 font-heading text-base font-semibold text-ink">{balance.name}</h2>
        <BalanceStateBadge status={balance.state} />
      </div>

      <div>
        <p className="m-0 text-xs text-muted-text">{t("providerBalances.balance")}</p>
        {balance.balanceKobo === null ? (
          <p className="m-0 mt-1 text-sm text-ink">
            {balance.state === "not_configured"
              ? t("providerBalances.notConfigured")
              : (balance.error ?? t("providerBalances.noAnswer"))}
          </p>
        ) : (
          <p className="tabular m-0 mt-1 font-heading text-2xl font-semibold text-ink">
            <FitText>{formatKobo(balance.balanceKobo)}</FitText>
          </p>
        )}
      </div>

      <KeyValueList
        columns={2}
        items={[
          { label: t("providerBalances.accountName"), value: balance.accountName ?? NO_VALUE },
          { label: t("providerBalances.accountNumber"), value: balance.accountNumber ?? NO_VALUE },
          {
            label: t("providerBalances.providerUpdatedAt"),
            value: balance.providerUpdatedAt ? (
              <DateText iso={balance.providerUpdatedAt} />
            ) : (
              NO_VALUE
            ),
          },
          { label: t("providerBalances.checkedAt"), value: <DateText iso={balance.checkedAt} /> },
        ]}
      />
    </article>
  );
}

/** A provider before a code has been entered: its name, and nothing about the money. */
export function HiddenBalanceCard({ name, configured }: { name: string; configured: boolean }) {
  return (
    <article className="card flex min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 font-heading text-base font-semibold text-ink">{name}</h2>
        <BalanceStateBadge status={configured ? "hidden" : "not_configured"} />
      </div>
      <div>
        <p className="m-0 text-xs text-muted-text">{t("providerBalances.balance")}</p>
        {configured ? (
          <p className="m-0 mt-1 font-heading text-2xl font-semibold text-ink">
            <span aria-hidden="true">{t("providerBalances.masked")}</span>
            <span className="sr-only">{t("providerBalances.state.hidden")}</span>
          </p>
        ) : (
          <p className="m-0 mt-1 text-sm text-ink">{t("providerBalances.notConfigured")}</p>
        )}
      </div>
    </article>
  );
}
