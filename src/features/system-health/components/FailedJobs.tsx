import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useCan } from "@/features/auth";
import { createReplayRequest, requestKeys } from "@/features/requests";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DataTable } from "@/shared/components/DataTable";
import { DateText } from "@/shared/components/DateText";
import { DetailsSheet } from "@/shared/components/DetailsSheet";
import { FilterBar } from "@/shared/components/FilterBar";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import type { StatusTone } from "@/shared/components/statusTones";
import { Button } from "@/shared/components/ui/Button";
import { NativeSelect } from "@/shared/components/ui/NativeSelect";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { useUrlFilters } from "@/shared/hooks/useUrlFilters";
import { messages } from "@/shared/i18n/messages";
import { t, type MessageKey } from "@/shared/i18n/t";
import { formatCount, NO_VALUE } from "@/shared/lib/format";
import {
  getFailedJobPayload,
  listFailedJobs,
  type FailedJob,
  type ReplayState,
} from "../api/failedJobsApi";
import { RecordedPayload } from "./RecordedPayload";

const DEFAULTS = { queue: "all", reference: "", page: "1", limit: "10" };

const REPLAY_TONES: Record<ReplayState, StatusTone> = {
  not_replayable: "neutral",
  available: "info",
  awaiting_approval: "warning",
  sent: "warning",
  completed: "success",
  failed_again: "danger",
};

function ReplayBadge({ state }: { state: ReplayState }) {
  return <StatusBadge tone={REPLAY_TONES[state]} label={t(`jobs.failed.replay.${state}`)} />;
}

/** What staff should check when this queue's job was lost, for the queues where money is involved. */
function whatToCheck(queue: string) {
  const key = `jobs.failed.check.${queue}`;
  return key in messages ? t(key as MessageKey) : null;
}

export function FailedJobs() {
  const can = useCan();
  const queryClient = useQueryClient();
  const [replaying, setReplaying] = useState<FailedJob | null>(null);
  const [filters, setFilter, { setFilters }] = useUrlFilters(DEFAULTS);
  const page = Math.max(1, Number(filters.page) || 1);
  const limit = Number(filters.limit) || 10;
  const query = {
    queue: filters.queue === "all" ? undefined : filters.queue,
    reference: filters.reference || undefined,
    page,
    limit,
  };
  const jobs = useApiQuery(["system", "failed-jobs", query], () => listFailedJobs(query), {
    keepPreviousPage: true,
  });
  const [selected, setSelected] = useState<FailedJob | null>(null);
  const dirty = filters.queue !== "all" || filters.reference !== "";
  const clear = () => setFilters({ queue: "all", reference: "" });
  const queues = jobs.data?.queues ?? [];
  const check = selected ? whatToCheck(selected.queue) : null;

  return (
    <>
      <FilterBar
        search={{
          value: filters.reference,
          onChange: (value) => setFilter("reference", value),
          placeholder: t("jobs.failed.search"),
          label: t("jobs.failed.search"),
        }}
        onClear={clear}
        dirty={dirty}
      >
        <NativeSelect
          aria-label={t("jobs.failed.col.queue")}
          placeholder={t("jobs.failed.col.queue")}
          className="w-64"
          value={filters.queue}
          onChange={(event) => setFilter("queue", event.target.value)}
        >
          <option value="all">{t("jobs.failed.allQueues")}</option>
          {queues.map(({ queue, count }) => (
            <option key={queue} value={queue}>
              {t("jobs.failed.queueOption", { queue, count: formatCount(count) })}
            </option>
          ))}
          {/* Kept while the list loads, so a queue chosen in the address bar stays selected. */}
          {filters.queue !== "all" && !queues.some((item) => item.queue === filters.queue) ? (
            <option value={filters.queue}>{filters.queue}</option>
          ) : null}
        </NativeSelect>
      </FilterBar>

      <SectionCard description={t("jobs.failed.description")} flush>
        <AsyncBody
          query={jobs}
          isEmpty={(data) => data.total === 0}
          emptyTitle={t("jobs.failed.empty")}
          emptyDescription={t("jobs.failed.empty.description")}
          filtered={dirty}
          onClearFilters={clear}
        >
          {(data) => (
            <DataTable<FailedJob>
              storageKey="system-failed-jobs"
              caption={t("jobs.tab.failed")}
              rows={data.rows}
              page={page}
              limit={limit}
              total={data.total}
              onPageChange={(next) => setFilters({ page: String(next) })}
              onLimitChange={(next) => setFilters({ limit: String(next) })}
              getRowId={(job) => job.id}
              onRowOpen={setSelected}
              columns={[
                {
                  key: "queue",
                  header: t("jobs.failed.col.queue"),
                  cell: (job) => <span className="font-mono break-all">{job.queue}</span>,
                },
                {
                  key: "reference",
                  header: t("jobs.failed.col.reference"),
                  cell: (job) => <span className="break-all">{job.reference ?? NO_VALUE}</span>,
                },
                {
                  key: "error",
                  header: t("jobs.failed.col.error"),
                  cell: (job) => <span className="line-clamp-2 break-words">{job.error}</span>,
                },
                {
                  key: "attempts",
                  header: t("jobs.failed.col.attempts"),
                  align: "right",
                  cell: (job) => formatCount(job.attempts),
                },
                {
                  key: "replay",
                  header: t("jobs.failed.col.replay"),
                  cell: (job) => <ReplayBadge state={job.replayState} />,
                },
                {
                  key: "when",
                  header: t("jobs.failed.col.when"),
                  cell: (job) => <DateText iso={job.failedAt} />,
                },
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>

      <DetailsSheet
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
        size="md"
        title={t("jobs.failed.details")}
        description={selected?.queue}
        action={
          selected?.replayState === "available" && can("failed_job:replay") ? (
            <Button onClick={() => setReplaying(selected)}>
              {t("jobs.failed.replay.request")}
            </Button>
          ) : null
        }
      >
        {selected ? (
          <div className="flex flex-col gap-5">
            {check ? <p className="m-0 text-sm text-ink">{check}</p> : null}
            <div className="flex flex-col gap-1.5">
              <ReplayBadge state={selected.replayState} />
              <p className="m-0 text-sm text-muted-text">
                {t(`jobs.failed.replay.${selected.replayState}.note`)}
              </p>
              {selected.replayOf ? (
                <p className="m-0 text-sm text-muted-text">
                  {t("jobs.failed.replay.of", { id: selected.replayOf })}
                </p>
              ) : null}
            </div>
            <KeyValueList
              columns={1}
              items={[
                {
                  label: t("jobs.failed.reason"),
                  value: t(`jobs.failed.reason.${selected.reason}`),
                },
                {
                  label: t("jobs.failed.col.reference"),
                  value: <span className="break-all">{selected.reference ?? NO_VALUE}</span>,
                },
                {
                  label: t("jobs.failed.col.error"),
                  value: <span className="break-words">{selected.error}</span>,
                },
                {
                  label: t("jobs.failed.col.attempts"),
                  value: formatCount(selected.attempts),
                },
                {
                  label: t("jobs.failed.col.when"),
                  value: <DateText iso={selected.failedAt} />,
                },
              ]}
            />
            {/* Keyed, so one job's content is never shown under another. */}
            <RecordedPayload
              key={selected.id}
              load={() => getFailedJobPayload(selected.id)}
              note={t("jobs.failed.payload.note")}
              emptyNote={t("jobs.failed.payload.none")}
            />
          </div>
        ) : null}
      </DetailsSheet>

      <ActionDialog
        open={replaying !== null}
        onOpenChange={(open) => !open && setReplaying(null)}
        title={t("jobs.failed.replay.request")}
        description={replaying?.reference ?? replaying?.queue}
        impact={t("jobs.failed.replay.impact")}
        confirmLabel={t("jobs.failed.replay.request")}
        onConfirm={async ({ reason }) => {
          if (replaying) {
            await createReplayRequest({ failedJobId: replaying.id, reason: reason.trim() });
          }
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["system", "failed-jobs"] }),
            queryClient.invalidateQueries({ queryKey: requestKeys.all }),
          ]);
          // The open record is out of date, so it is closed; the list shows its new state.
          setSelected(null);
          return t("jobs.failed.replay.done");
        }}
      />
    </>
  );
}
