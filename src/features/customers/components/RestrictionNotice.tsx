import { Prohibit } from "@phosphor-icons/react";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { customerToolKeys, getRestrictions } from "../api/customerToolsApi";

/** Shown above every tab while a restriction is in force, so nobody has to go looking for it. */
export function RestrictionNotice({ customerId }: { customerId: string }) {
  const { data } = useApiQuery(customerToolKeys.restrictions(customerId), () =>
    getRestrictions(customerId),
  );
  const active = data?.active;
  if (!active) return null;
  return (
    <output className="flex items-start gap-2 rounded-md bg-warning-bg p-3 text-sm text-warning-text">
      <Prohibit aria-hidden="true" size={16} className="mt-0.5 shrink-0" />
      <span>
        {t("customerTools.restriction.notice", {
          type: t(`customerTools.restriction.type.${active.type}`),
          detail: t(`customerTools.restriction.detail.${active.type}`),
        })}
      </span>
    </output>
  );
}
