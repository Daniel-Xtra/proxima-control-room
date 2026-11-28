import { ArrowClockwise } from "@phosphor-icons/react";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";
import { useProviderBalances } from "../api/queries";
import { ProviderBalanceCard } from "../components/ProviderBalanceCard";

/** What the company holds at its payment providers. Nothing here moves money. */
export function ProviderBalancesPage() {
  const result = useProviderBalances();

  return (
    <>
      <PageHeader
        title={t("providerBalances.title")}
        description={t("providerBalances.description")}
        crumbs={[{ label: t("nav.group.payments") }, { label: t("providerBalances.title") }]}
        actions={
          <Button
            variant="outline"
            disabled={result.isFetching}
            onClick={() => void result.refetch()}
          >
            <ArrowClockwise aria-hidden="true" />
            {t("providerBalances.refresh")}
          </Button>
        }
      />
      <AsyncBody
        query={result}
        isEmpty={(rows) => rows.length === 0}
        emptyTitle={t("providerBalances.empty")}
        skeletonRows={3}
      >
        {(rows) => (
          <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-2">
            {rows.map((row) => (
              <li key={row.id} className="min-w-0">
                <ProviderBalanceCard balance={row} />
              </li>
            ))}
          </ul>
        )}
      </AsyncBody>
    </>
  );
}
