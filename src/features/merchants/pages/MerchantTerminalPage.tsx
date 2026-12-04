import { useParams } from "react-router-dom";
import { PageHeader } from "@/shared/components/PageHeader";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { getBusiness, listTerminals } from "../api/merchantsApi";
import { TransactionList } from "../components/TransactionList";

export function MerchantTerminalPage() {
  const { businessId = "", terminalId = "" } = useParams();
  const business = useApiQuery(["merchants", "business", businessId], () =>
    getBusiness(businessId),
  );
  const terminals = useApiQuery(["merchants", "terminals", businessId], () =>
    listTerminals(businessId),
  );
  const terminal = terminals.data?.find((row) => row.id === terminalId);
  const title = terminal?.name ?? terminal?.serialNumber ?? t("merchants.terminal");

  return (
    <>
      <PageHeader
        title={title}
        description={t("merchants.txn.terminalDescription")}
        crumbs={[
          { label: t("merchants.title"), to: "/merchants" },
          {
            label: business.data?.name ?? t("merchants.business"),
            to: `/merchants/businesses/${businessId}`,
          },
          { label: title },
        ]}
      />
      <TransactionList businessId={businessId} terminalId={terminalId} />
    </>
  );
}
