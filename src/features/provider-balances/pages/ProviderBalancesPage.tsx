import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useState } from "react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";
import { useBalanceProviders } from "../api/queries";
import { HiddenBalanceCard, ProviderBalanceCard } from "../components/ProviderBalanceCard";
import { RevealBalancesDialog } from "../components/RevealBalancesDialog";
import { useRevealedBalances } from "../hooks/useRevealedBalances";

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** What the company holds at its payment providers. Hidden until an authenticator code is entered. */
export function ProviderBalancesPage() {
  const providers = useBalanceProviders();
  const { balances, secondsLeft, show, hide } = useRevealedBalances();
  const [asking, setAsking] = useState(false);

  return (
    <>
      <PageHeader
        title={t("providerBalances.title")}
        description={t("providerBalances.description")}
        crumbs={[{ label: t("nav.group.payments") }, { label: t("providerBalances.title") }]}
        actions={
          balances ? (
            <Button variant="outline" onClick={hide}>
              <EyeSlash aria-hidden="true" />
              {t("providerBalances.hide")}
            </Button>
          ) : (
            <Button disabled={!providers.data?.length} onClick={() => setAsking(true)}>
              <Eye aria-hidden="true" />
              {t("providerBalances.view")}
            </Button>
          )
        }
      />
      {balances ? (
        <>
          <p className="tabular m-0 mb-3 text-sm text-muted-text">
            {t("providerBalances.hidesIn", { time: clock(secondsLeft) })}
          </p>
          <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-2">
            {balances.map((row) => (
              <li key={row.id} className="min-w-0">
                <ProviderBalanceCard balance={row} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <AsyncBody
          query={providers}
          isEmpty={(rows) => rows.length === 0}
          emptyTitle={t("providerBalances.empty")}
          skeletonRows={3}
        >
          {(rows) => (
            <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-2">
              {rows.map((row) => (
                <li key={row.id} className="min-w-0">
                  <HiddenBalanceCard name={row.name} configured={row.configured} />
                </li>
              ))}
            </ul>
          )}
        </AsyncBody>
      )}
      <RevealBalancesDialog open={asking} onOpenChange={setAsking} onRevealed={show} />
    </>
  );
}
