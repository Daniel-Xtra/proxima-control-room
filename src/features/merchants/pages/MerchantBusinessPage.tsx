import { useParams } from "react-router-dom";
import { Can } from "@/features/auth";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { PageHeader } from "@/shared/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { getBusiness } from "../api/merchantsApi";
import { SweepHistory } from "../components/SweepHistory";
import { SweepSettings } from "../components/SweepSettings";
import { TerminalList } from "../components/TerminalList";
import { TransactionList } from "../components/TransactionList";
import { VerificationBadge } from "../model/badges";

const DEFAULTS = { tab: "terminals" };

export function MerchantBusinessPage() {
  const { businessId = "" } = useParams();
  const [{ tab }, setFilter] = useUrlFilters(DEFAULTS);
  const business = useApiQuery(["merchants", "business", businessId], () =>
    getBusiness(businessId),
  );
  const data = business.data;
  const title = data?.name ?? t("merchants.business");

  return (
    <>
      <PageHeader
        title={title}
        crumbs={[
          { label: t("merchants.title"), to: "/merchants" },
          ...(data ? [{ label: data.owner.name, to: `/merchants/${data.owner.id}` }] : []),
          { label: title },
        ]}
        meta={data ? <VerificationBadge status={data.verificationStatus} /> : undefined}
      />
      <AsyncBody query={business}>
        {(loaded) => (
          <Tabs value={tab} onValueChange={(value) => setFilter("tab", value)}>
            <TabsList>
              <TabsTrigger value="terminals">{t("merchants.tab.terminals")}</TabsTrigger>
              <Can permission="transaction:view">
                <TabsTrigger value="transactions">{t("merchants.tab.transactions")}</TabsTrigger>
              </Can>
              <TabsTrigger value="settings">{t("merchants.tab.settings")}</TabsTrigger>
              <TabsTrigger value="history">{t("merchants.tab.history")}</TabsTrigger>
            </TabsList>
            <TabsContent value="terminals">
              <TerminalList businessId={businessId} />
            </TabsContent>
            <Can permission="transaction:view">
              <TabsContent value="transactions">
                <TransactionList businessId={businessId} />
              </TabsContent>
            </Can>
            <TabsContent value="settings">
              <SweepSettings configs={loaded.sweepConfigs} />
            </TabsContent>
            <TabsContent value="history">
              <SweepHistory businessId={businessId} />
            </TabsContent>
          </Tabs>
        )}
      </AsyncBody>
    </>
  );
}
