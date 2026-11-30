import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Can } from "@/features/auth";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { SectionCard } from "@/shared/components/SectionCard";
import { Timeline } from "@/shared/components/Timeline";
import { Button } from "@/shared/components/ui/Button";
import { Label } from "@/shared/components/ui/Label";
import { Textarea } from "@/shared/components/ui/Textarea";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import {
  addSupportNote,
  customerToolKeys,
  listSupportNotes,
  NOTES_PER_PAGE,
} from "../api/customerToolsApi";
import type { Customer } from "../model/types";

export function CustomerNotesTab({ customer }: { customer: Customer }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const notes = useApiQuery(
    customerToolKeys.notes(customer.id, page),
    () => listSupportNotes(customer.id, page),
    { keepPreviousPage: true },
  );
  const pages = Math.ceil((notes.data?.total ?? 0) / NOTES_PER_PAGE);

  return (
    <>
      <SectionCard
        title={t("customerTools.notes.title")}
        description={t("customerTools.notes.hint")}
        actions={
          <Can permission="support_note:create">
            <Button size="sm" onClick={() => setOpen(true)}>
              {t("customerTools.notes.add")}
            </Button>
          </Can>
        }
      >
        <AsyncBody
          query={notes}
          filtered={false}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("customerTools.notes.empty")}
          skeletonRows={3}
        >
          {(data) => (
            <div className="flex flex-col gap-4">
              <Timeline
                entries={data.items.map((note) => ({
                  id: String(note.id),
                  title: <span className="whitespace-pre-wrap break-words">{note.body}</span>,
                  at: note.created_at,
                  actor: note.author_name ?? t("customerTools.unknownStaff"),
                }))}
              />
              {pages > 1 ? (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    {t("customerTools.notes.newer")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pages}
                    onClick={() => setPage(page + 1)}
                  >
                    {t("customerTools.notes.older")}
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </AsyncBody>
      </SectionCard>

      <ActionDialog
        open={open}
        onOpenChange={(next) => {
          if (!next) setText("");
          setOpen(next);
        }}
        title={t("customerTools.notes.add")}
        description={customer.name}
        confirmLabel={t("customerTools.notes.add")}
        requireTotp={false}
        requireReason={false}
        blocked={text.trim().length < 3}
        onConfirm={async () => {
          await addSupportNote(customer.id, text.trim());
          setPage(1);
          await queryClient.invalidateQueries({
            queryKey: customerToolKeys.allNotes(customer.id),
          });
          return t("customerTools.notes.done");
        }}
      >
        <div>
          <Label htmlFor="support-note">{t("customerTools.notes.label")}</Label>
          <Textarea
            id="support-note"
            className="mt-1"
            maxLength={2000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-describedby="support-note-help"
          />
          <p id="support-note-help" className="m-0 mt-1 text-xs text-muted-text">
            {t("customerTools.notes.help")}
          </p>
        </div>
      </ActionDialog>
    </>
  );
}
