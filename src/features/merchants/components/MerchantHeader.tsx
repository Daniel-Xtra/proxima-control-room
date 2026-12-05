import { Envelope, Phone } from "@phosphor-icons/react";
import { t } from "@/shared/i18n/t";
import { cn } from "@/shared/lib/cn";
import type { Merchant } from "../model/types";
import { Avatar } from "./Avatar";
import { MaskedValue } from "./MaskedValue";

/** Who the merchant is at a glance: name, type, state, and how to reach them. Laid out like the customer header. */
export function MerchantHeader({ merchant }: { merchant: Merchant }) {
  return (
    <div className="mb-5 flex items-start gap-4">
      <Avatar
        name={merchant.name}
        className="size-14 bg-info-bg font-heading text-lg text-info-text"
      />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="m-0 font-heading text-2xl font-semibold text-ink">{merchant.name}</h2>
          <span className="text-sm text-muted-text">{t(`merchants.type.${merchant.type}`)}</span>
        </div>
        <ul className="m-0 mt-2 flex list-none flex-wrap items-center gap-x-4 gap-y-1.5 p-0 text-sm text-muted-text">
          <li className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                merchant.enabled ? "bg-success-solid" : "bg-muted-text",
              )}
            />
            <span className="text-ink">
              {t(merchant.enabled ? "merchants.state.enabled" : "merchants.state.disabled")}
            </span>
          </li>
          <li className="flex items-center gap-1.5">
            <Phone aria-hidden="true" className="size-4 shrink-0" />
            <span className="sr-only">{t("merchants.phone")}</span>
            <MaskedValue
              target={{ merchantId: merchant.id }}
              field="phone_number"
              label={t("merchants.phone")}
              masked={merchant.phone}
            />
          </li>
          <li className="flex min-w-0 items-center gap-1.5">
            <Envelope aria-hidden="true" className="size-4 shrink-0" />
            <span className="sr-only">{t("merchants.email")}</span>
            <span className="min-w-0 break-all">
              <MaskedValue
                target={{ merchantId: merchant.id }}
                field="email"
                label={t("merchants.email")}
                masked={merchant.email}
              />
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
