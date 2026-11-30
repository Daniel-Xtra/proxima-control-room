import { Copy, Eye } from "@phosphor-icons/react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";

interface RecordedPayloadProps {
  load: () => Promise<unknown>;
  /** What has been hidden, and that the view is recorded. */
  note: string;
  /** Said instead of the content when there is none to show. */
  emptyNote?: string;
}

/**
 * The content of a queued message. It is fetched only when asked for, because every view is recorded. The server has
 * already hidden what must not be shown.
 */
export function RecordedPayload({ load, note, emptyNote }: RecordedPayloadProps) {
  const payload = useMutation({ mutationFn: load });
  const empty = payload.data === null && emptyNote !== undefined;
  const text = payload.data === undefined || empty ? null : JSON.stringify(payload.data, null, 2);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t("jobs.delivery.payload.copied"));
    } catch {
      toast.error(t("jobs.delivery.payload.copyFailed"));
    }
  };

  return (
    <section aria-label={t("jobs.delivery.payload")} className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-medium text-ink">{t("jobs.delivery.payload")}</h3>
        {text !== null ? (
          <Button variant="outline" size="sm" onClick={() => void copy(text)}>
            <Copy aria-hidden="true" />
            {t("jobs.delivery.payload.copy")}
          </Button>
        ) : empty ? null : (
          <Button
            variant="outline"
            size="sm"
            disabled={payload.isPending}
            onClick={() => payload.mutate()}
          >
            <Eye aria-hidden="true" />
            {payload.isPending ? t("state.loading") : t("jobs.delivery.payload.show")}
          </Button>
        )}
      </div>
      <p className="m-0 text-xs text-muted-text">{empty ? emptyNote : note}</p>
      {payload.isError ? (
        <p role="alert" className="m-0 text-sm text-danger-text">
          {payload.error.message}
        </p>
      ) : null}
      {text === null ? null : (
        <pre className="dropdown-scroll m-0 max-h-96 overflow-auto rounded-md border border-border bg-surface-muted p-3 text-xs text-ink">
          {text}
        </pre>
      )}
    </section>
  );
}
