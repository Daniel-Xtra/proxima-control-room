import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { Label } from "@/shared/components/ui/Label";
import { NativeSelect } from "@/shared/components/ui/NativeSelect";
import { t } from "@/shared/i18n/t";
import { createRestrictionRequest } from "../api/requestsApi";
import { requestKeys } from "../api/queries";
import { RESTRICTION_TYPES, type RestrictionType } from "../model/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** `apply` adds or changes a restriction; `lift` removes the one in force. */
  mode: "apply" | "lift";
  customer: { id: string; name: string };
  /** The restriction in force, when known. It is left out of the choices. */
  current: RestrictionType | null;
  /** Links the request to the risk case it came from. */
  caseId?: string;
}

/** Maker step: nothing changes until a second person approves. */
export function RequestRestrictionDialog({
  open,
  onOpenChange,
  mode,
  customer,
  current,
  caseId,
}: Props) {
  const queryClient = useQueryClient();
  const [type, setType] = useState<RestrictionType | "">("");
  const lifting = mode === "lift";

  return (
    <ActionDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setType("");
        onOpenChange(next);
      }}
      title={t(`customerTools.restriction.dialog.${lifting ? "lift" : "add"}`)}
      description={customer.name}
      impact={t(`customerTools.restriction.dialog.${lifting ? "liftImpact" : "addImpact"}`, {
        name: customer.name,
      })}
      confirmLabel={t("requests.submit")}
      destructive={!lifting}
      blocked={!lifting && type === ""}
      onConfirm={async ({ reason }) => {
        await createRestrictionRequest(
          lifting
            ? { mode: "lift", customerId: customer.id, reason }
            : {
                mode: "apply",
                customerId: customer.id,
                reason,
                type: type as RestrictionType,
                caseId,
              },
        );
        await queryClient.invalidateQueries({ queryKey: requestKeys.all });
        return t("requests.submitted");
      }}
    >
      {lifting ? null : (
        <div>
          <Label htmlFor="restriction-type">{t("customerTools.restriction.dialog.type")}</Label>
          <NativeSelect
            id="restriction-type"
            className="mt-1"
            value={type}
            onChange={(event) => setType(event.target.value as RestrictionType | "")}
            aria-describedby="restriction-type-help"
          >
            <option value="" disabled>
              {t("customerTools.restriction.dialog.choose")}
            </option>
            {RESTRICTION_TYPES.filter((option) => option !== current).map((option) => (
              <option key={option} value={option}>
                {t(`customerTools.restriction.type.${option}`)}
              </option>
            ))}
          </NativeSelect>
          <p id="restriction-type-help" className="m-0 mt-1 text-xs text-muted-text">
            {type ? t(`customerTools.restriction.detail.${type}`) : null}
          </p>
        </div>
      )}
    </ActionDialog>
  );
}
