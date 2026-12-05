import { useParams } from "react-router-dom";
import { Can } from "@/features/auth";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { PageHeader } from "@/shared/components/PageHeader";
import { SectionCard } from "@/shared/components/SectionCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/Tabs";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { t } from "@/shared/i18n/t";
import { getBusiness } from "../api/merchantsApi";
import { MaskedValue } from "../components/MaskedValue";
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
          <div className="flex flex-col gap-4">
            <SectionCard>
              <KeyValueList
                columns={3}
                items={[
                  {
                    label: t("merchants.phone"),
                    value: (
                      <MaskedValue
                        target={{ businessId }}
                        field="phone_number"
                        label={t("merchants.phone")}
                        masked={loaded.phone}
                      />
                    ),
                  },
                  {
                    label: t("merchants.email"),
                    value: (
                      <MaskedValue
                        target={{ businessId }}
                        field="email"
                        label={t("merchants.email")}
                        masked={loaded.email}
                      />
                    ),
                  },
                  {
                    label: t("merchants.mainAccount"),
                    value: (
                      <MaskedValue
                        target={{ businessId }}
                        field="account_number"
                        label={t("merchants.mainAccount")}
                        masked={loaded.mainAccount?.accountNumber ?? null}
                      />
                    ),
                  },
                ]}
              />
            </SectionCard>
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
          </div>
        )}
      </AsyncBody>
    </>
  );
}
