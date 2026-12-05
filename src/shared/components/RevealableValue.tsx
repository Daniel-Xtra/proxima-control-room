import { Eye } from "@phosphor-icons/react";
import { useState } from "react";
import { t } from "../i18n/t";
import { ActionDialog } from "./ActionDialog";
import { Button } from "./ui/Button";

interface Props {
  label: string;
  /** What to show until the real value is revealed. */
  masked: string;
  canReveal: boolean;
  /** Fetches the real value. The backend writes the access to the audit log before it returns it. */
  onReveal: (reason: string) => Promise<string | null | undefined>;
}

/** A masked value with a reveal button. Revealing asks for a reason and an authenticator code. */
export function RevealableValue({ label, masked, canReveal, onReveal }: Props) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string>();

  return (
    // A double-click here (also inside the dialog) must not open the table row it sits in.
    <span
      className="inline-flex items-center gap-1.5"
      onDoubleClick={(event) => event.stopPropagation()}
    >
      <span className="tabular">{value ?? masked}</span>
      {canReveal && value === undefined ? (
        <Button
          variant="ghost"
          size="icon-lg"
          className="size-6"
          aria-label={t("customers.reveal.button", { field: label })}
          onClick={() => setOpen(true)}
        >
          <Eye aria-hidden="true" />
        </Button>
      ) : null}
      <ActionDialog
        open={open}
        onOpenChange={setOpen}
        title={t("customers.reveal.title", { field: label })}
        impact={t("customers.reveal.impact")}
        confirmLabel={t("customers.reveal.confirm")}
        onConfirm={async ({ reason }) => {
          const revealed = await onReveal(reason);
          setValue(revealed ?? t("common.notAvailable"));
          return t("customers.reveal.done");
        }}
      />
    </span>
  );
}
