import { Link, useParams } from "react-router-dom";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { MoneyText } from "@/shared/components/MoneyText";
import { PageHeader } from "@/shared/components/PageHeader";
import { SectionCard } from "@/shared/components/SectionCard";
import { SimpleTable } from "@/shared/components/SimpleTable";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { formatCount, NO_VALUE } from "@/shared/lib/format";
import { getMerchant } from "../api/merchantsApi";
import { Lines } from "../components/Lines";
import { AccountBadge, VerificationBadge } from "../model/badges";
import type { Business } from "../model/types";

export function MerchantPage() {
  const { merchantId = "" } = useParams();
  const merchant = useApiQuery(["merchants", "detail", merchantId], () => getMerchant(merchantId));
  const title = merchant.data?.name ?? t("merchants.merchant");

  return (
    <>
      <PageHeader
        title={title}
        crumbs={[
          { label: t("nav.group.customers") },
          { label: t("merchants.title"), to: "/merchants" },
          { label: title },
        ]}
        meta={
          merchant.data ? (
            <AccountBadge status={merchant.data.enabled ? "enabled" : "disabled"} />
          ) : undefined
        }
      />
      <AsyncBody query={merchant}>
        {(data) => (
          <div className="flex flex-col gap-4">
            <SectionCard title={t("merchants.profile")}>
              <KeyValueList
                columns={3}
                items={[
                  { label: t("merchants.col.type"), value: t(`merchants.type.${data.type}`) },
                  { label: t("merchants.phone"), value: data.phone ?? NO_VALUE },
                  { label: t("merchants.email"), value: data.email ?? NO_VALUE },
                  {
                    label: t("merchants.col.joined"),
                    value: <DateText iso={data.joinedAt} dateOnly />,
                  },
                  {
                    label: t("merchants.col.businesses"),
                    value: formatCount(data.businessCount),
                  },
                  {
                    label: t("merchants.col.terminals"),
                    value: formatCount(data.terminalCount),
                  },
                ]}
              />
            </SectionCard>

            <SectionCard title={t("merchants.col.businesses")} flush>
              {data.businesses.length === 0 ? (
                <p className="m-0 p-4 text-sm text-muted-text">{t("merchants.noBusinesses")}</p>
              ) : (
                <SimpleTable<Business>
                  caption={t("merchants.col.businesses")}
                  rows={data.businesses}
                  getRowId={(business) => business.id}
                  columns={[
                    {
                      key: "business",
                      header: t("merchants.business"),
                      cell: (b) => (
                        <div>
                          <Link
                            to={`/merchants/businesses/${b.id}`}
                            className="font-medium text-ink underline"
                          >
                            {b.name}
                          </Link>
                          {b.isSubBusiness ? (
                            <p className="m-0 text-xs text-muted-text">
                              {b.parentName
                                ? t("merchants.subBusinessOf", { name: b.parentName })
                                : t("merchants.subBusiness")}
                            </p>
                          ) : null}
                        </div>
                      ),
                    },
                    {
                      key: "verification",
                      header: t("merchants.verification"),
                      cell: (b) => <VerificationBadge status={b.verificationStatus} />,
                    },
                    {
                      key: "account",
                      header: t("merchants.mainAccount"),
                      cell: (b) =>
                        b.mainAccount ? (
                          <Lines main={b.mainAccount.name} sub={b.mainAccount.accountNumber} />
                        ) : (
                          NO_VALUE
                        ),
                    },
                    {
                      key: "balance",
                      header: t("merchants.balance"),
                      align: "right",
                      cell: (b) =>
                        b.mainAccount?.balanceKobo == null ? (
                          NO_VALUE
                        ) : (
                          <MoneyText kobo={b.mainAccount.balanceKobo} />
                        ),
                    },
                    {
                      key: "terminals",
                      header: t("merchants.col.terminals"),
                      align: "right",
                      cell: (b) => formatCount(b.terminalCount),
                    },
                  ]}
                />
              )}
            </SectionCard>
          </div>
        )}
      </AsyncBody>
    </>
  );
}
