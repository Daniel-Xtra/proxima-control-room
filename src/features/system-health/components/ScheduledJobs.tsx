import { ArrowClockwise, Play } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useCan } from "@/features/auth";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { SectionCard } from "@/shared/components/SectionCard";
import { SimpleTable } from "@/shared/components/SimpleTable";
import { Button } from "@/shared/components/ui/Button";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { NO_VALUE } from "@/shared/lib/format";
import { getScheduledJobs, runScheduledJob, type ScheduledJob } from "../api/systemApi";
import { describeSchedule, formatDuration } from "../utils/schedule";
import { JobStatusBadge } from "./JobStatusBadge";

const when = (iso: string | null) => (iso ? <DateText iso={iso} /> : NO_VALUE);

export function ScheduledJobs() {
  const result = useApiQuery(["system", "cron"], getScheduledJobs, {
    // While something is running, the list is checked again so its row shows the result.
    refetchInterval: (query) =>
      query.state.data?.jobs.some((job) => job.runNow && job.status === "running") ? 5_000 : false,
  });
  const canRun = useCan()("jobs:run");
  const queryClient = useQueryClient();
  const [running, setRunning] = useState<ScheduledJob | null>(null);

  return (
    <>
      <SectionCard
        title={t("jobs.tab.scheduled")}
        description={t("jobs.cron.description")}
        actions={
          <Button variant="outline" size="sm" onClick={() => void result.refetch()}>
            <ArrowClockwise aria-hidden="true" />
            {t("jobs.refresh")}
          </Button>
        }
        flush
      >
        <AsyncBody query={result}>
          {({ jobs }) => (
            <SimpleTable<ScheduledJob>
              storageKey="system-cron"
              caption={t("jobs.tab.scheduled")}
              rows={jobs}
              getRowId={(job) => job.key}
              columns={[
                { key: "name", header: t("jobs.cron.col.job"), cell: (job) => job.name },
                {
                  key: "schedule",
                  header: t("jobs.cron.col.schedule"),
                  cell: (job) => describeSchedule(job.schedule),
                },
                {
                  key: "status",
                  header: t("jobs.cron.col.lastRun"),
                  cell: (job) => <JobStatusBadge status={job.status} />,
                },
                {
                  key: "started",
                  header: t("jobs.cron.col.started"),
                  cell: (job) => when(job.lastStartedAt),
                },
                {
                  key: "duration",
                  header: t("jobs.cron.col.duration"),
                  cell: (job) =>
                    job.lastDurationMs === null || job.status === "running"
                      ? NO_VALUE
                      : formatDuration(job.lastDurationMs),
                },
                {
                  key: "succeeded",
                  header: t("jobs.cron.col.succeeded"),
                  cell: (job) => when(job.lastSucceededAt),
                },
                {
                  key: "error",
                  header: t("jobs.col.error"),
                  cell: (job) => <span className="break-words">{job.lastError ?? NO_VALUE}</span>,
                },
                ...(canRun
                  ? [
                      {
                        key: "run",
                        header: "",
                        alwaysVisible: true,
                        align: "right" as const,
                        // Offered even while the row says running: a run cut off by a restart stays that way, and the
                        // server refuses a second run of one that really is under way.
                        cell: (job: ScheduledJob) =>
                          job.runNow ? (
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label={t("jobs.cron.run.title", { job: job.name })}
                              onClick={() => setRunning(job)}
                            >
                              <Play aria-hidden="true" />
                              {t("jobs.cron.run")}
                            </Button>
                          ) : null,
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </AsyncBody>
      </SectionCard>
      <ActionDialog
        open={running !== null}
        onOpenChange={(open) => !open && setRunning(null)}
        title={t("jobs.cron.run.title", { job: running?.name ?? "" })}
        impact={t("jobs.cron.run.impact")}
        confirmLabel={t("jobs.cron.run")}
        onConfirm={async ({ reason }) => {
          if (running) await runScheduledJob(running.key, reason.trim());
          await queryClient.invalidateQueries({ queryKey: ["system", "cron"] });
          return t("jobs.cron.run.done");
        }}
      />
    </>
  );
}
