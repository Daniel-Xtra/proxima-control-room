import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { Label } from "@/shared/components/ui/Label";
import { Textarea } from "@/shared/components/ui/Textarea";
import { t } from "@/shared/i18n/t";
import { addCaseAlerts, addCaseNote, monitoringKeys, updateCase } from "../api/monitoringApi";
import type { CaseStatus, RiskAlert, RiskCaseDetail } from "../model/monitoring";
import { describeAlert } from "../model/monitoring";

export type CaseAction =
  | { kind: "note" }
  | { kind: "assign"; assignee: "me" | "none" }
  | { kind: "move"; status: CaseStatus }
  | { kind: "addAlert"; alert: RiskAlert };

interface Props {
  found: RiskCaseDetail;
  action: CaseAction | null;
  onClose: () => void;
}

export function moveLabel(from: CaseStatus, to: CaseStatus) {
  return t(
    from === "closed" ? "monitoring.case.move.reopen" : (`monitoring.case.move.${to}` as const),
  );
}

/** Every change to a case: a note, the assignee, the status or another alert. */
export function CaseActionDialog({ found, action, onClose }: Props) {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const closing = action?.kind === "move" && action.status === "closed";
  const writing = action?.kind === "note" || closing;
  const minimum = closing ? 10 : 3;

  const title = () => {
    if (!action) return "";
    if (action.kind === "note") return t("monitoring.case.addNote");
    if (action.kind === "addAlert") return t("monitoring.case.addAlert");
    if (action.kind === "move") return moveLabel(found.status, action.status);
    return t(action.assignee === "me" ? "monitoring.case.assignMe" : "monitoring.case.unassign");
  };

  const run = async (current: CaseAction) => {
    if (current.kind === "note") {
      await addCaseNote(found.id, text.trim());
      return t("monitoring.case.noteDone");
    }
    if (current.kind === "addAlert") {
      await addCaseAlerts(found.id, [current.alert.id]);
      return t("monitoring.case.addAlert.done");
    }
    await updateCase(
      found.id,
      current.kind === "assign"
        ? { assignee: current.assignee }
        : { status: current.status, ...(closing ? { outcome: text.trim() } : {}) },
    );
    return t("monitoring.case.updated");
  };

  return (
    <ActionDialog
      open={action !== null}
      onOpenChange={(open) => {
        if (open) return;
        setText("");
        onClose();
      }}
      title={title()}
      description={action?.kind === "addAlert" ? describeAlert(action.alert) : `${found.title}`}
      confirmLabel={title()}
      requireTotp={false}
      requireReason={false}
      blocked={writing && text.trim().length < minimum}
      onConfirm={async () => {
        const done = action ? await run(action) : "";
        await queryClient.invalidateQueries({ queryKey: monitoringKeys.all });
        return done;
      }}
    >
      {writing ? (
        <div>
          <Label htmlFor="case-text">
            {t(closing ? "monitoring.case.outcome" : "monitoring.case.note")}
          </Label>
          <Textarea
            id="case-text"
            className="mt-1"
            maxLength={closing ? 1000 : 2000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-describedby="case-text-help"
          />
          <p id="case-text-help" className="m-0 mt-1 text-xs text-muted-text">
            {t(closing ? "monitoring.case.outcomeHelp" : "monitoring.case.noteHelp")}
          </p>
        </div>
      ) : null}
    </ActionDialog>
  );
}
