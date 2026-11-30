import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { Input } from "@/shared/components/ui/Input";
import { Label } from "@/shared/components/ui/Label";
import { Textarea } from "@/shared/components/ui/Textarea";
import { t } from "@/shared/i18n/t";
import { dismissAlert, monitoringKeys, openCase } from "../api/monitoringApi";
import { describeAlert, type RiskAlert } from "../model/monitoring";

interface Props {
  /** The alert being acted on. The dialog is open while this is set. */
  alert: RiskAlert | null;
  onClose: () => void;
}

export function DismissAlertDialog({ alert, onClose }: Props) {
  const queryClient = useQueryClient();
  return (
    <ActionDialog
      open={alert !== null}
      onOpenChange={(open) => !open && onClose()}
      title={t("monitoring.dismiss.title")}
      description={alert ? `${alert.customerName} · ${describeAlert(alert)}` : undefined}
      impact={t("monitoring.dismiss.impact")}
      confirmLabel={t("monitoring.dismiss")}
      requireTotp={false}
      onConfirm={async ({ reason }) => {
        if (alert) await dismissAlert(alert.id, reason.trim());
        await queryClient.invalidateQueries({ queryKey: monitoringKeys.all });
        return t("monitoring.dismiss.done");
      }}
    />
  );
}

export function OpenCaseDialog({
  alert,
  onClose,
  onOpened,
}: Props & { onOpened: (caseId: string) => void }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [opened, setOpened] = useState<string>();

  const close = () => {
    setTitle("");
    setNote("");
    onClose();
    // Moving on waits until the result has been read and the dialog closed.
    if (opened) onOpened(opened);
    setOpened(undefined);
  };
  const noteText = note.trim();

  return (
    <ActionDialog
      open={alert !== null}
      onOpenChange={(open) => !open && close()}
      title={t("monitoring.openCase.title")}
      description={alert ? `${alert.customerName} · ${describeAlert(alert)}` : undefined}
      confirmLabel={t("monitoring.openCase")}
      requireTotp={false}
      requireReason={false}
      blocked={title.trim().length < 5 || (noteText.length > 0 && noteText.length < 3)}
      onConfirm={async () => {
        if (alert) {
          const created = await openCase({
            customerId: alert.customerId,
            title: title.trim(),
            alertIds: [alert.id],
            note: noteText || undefined,
          });
          setOpened(created.id);
        }
        await queryClient.invalidateQueries({ queryKey: monitoringKeys.all });
        return t("monitoring.openCase.done");
      }}
    >
      <div>
        <Label htmlFor="case-title">{t("monitoring.openCase.caseTitle")}</Label>
        <Input
          id="case-title"
          className="mt-1"
          maxLength={160}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-describedby="case-title-help"
        />
        <p id="case-title-help" className="m-0 mt-1 text-xs text-muted-text">
          {t("monitoring.openCase.caseTitleHelp")}
        </p>
      </div>
      <div>
        <Label htmlFor="case-first-note">{t("monitoring.openCase.note")}</Label>
        <Textarea
          id="case-first-note"
          className="mt-1"
          maxLength={2000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
    </ActionDialog>
  );
}
