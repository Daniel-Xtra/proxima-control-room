import { Storefront, UserCircle } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { Can } from "@/features/auth";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";

interface Props {
  name: string;
  accountType: string;
  customerId: string | null;
  businessId: string | null;
  merchantId: string | null;
}

/** Opens whoever holds the wallet: the customer for a retail one, otherwise the business or merchant. */
export function OpenOwnerButton({ name, accountType, customerId, businessId, merchantId }: Props) {
  const owner =
    accountType === "user"
      ? customerId && {
          permission: "customer:view" as const,
          to: `/customers/${customerId}`,
          label: t("customerWallets.openCustomer", { name }),
          Icon: UserCircle,
        }
      : (businessId || merchantId) && {
          permission: "merchant:view" as const,
          to: businessId ? `/merchants/businesses/${businessId}` : `/merchants/${merchantId}`,
          label: t(businessId ? "customerWallets.openBusiness" : "customerWallets.openMerchant", {
            name,
          }),
          Icon: Storefront,
        };
  if (!owner) return null;
  return (
    <Can permission={owner.permission}>
      <Button asChild variant="ghost" size="icon-lg">
        <Link to={owner.to} aria-label={owner.label} title={owner.label}>
          <owner.Icon aria-hidden="true" />
        </Link>
      </Button>
    </Can>
  );
}
