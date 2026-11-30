import { UserCircle } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { Can } from "@/features/auth";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";

interface Props {
  name: string;
  accountType: string;
  customerId: string | null;
}

/** Only retail wallets have a customer screen to open; business wallets show nothing. */
export function OpenCustomerButton({ name, accountType, customerId }: Props) {
  if (accountType !== "user" || !customerId) return null;
  return (
    <Can permission="customer:view">
      <Button asChild variant="ghost" size="icon-lg">
        <Link
          to={`/customers/${customerId}`}
          aria-label={t("customerWallets.openCustomer", { name })}
          title={t("customerWallets.openCustomer", { name })}
        >
          <UserCircle aria-hidden="true" />
        </Link>
      </Button>
    </Can>
  );
}
