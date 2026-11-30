import { request } from "@/shared/api/client";

export type FailureReason = "handler_failed" | "unreadable";

export type ReplayState =
  "not_replayable" | "available" | "awaiting_approval" | "sent" | "completed" | "failed_again";

export interface FailedJob {
  id: string;
  queue: string;
  reason: FailureReason;
  error: string;
  attempts: number;
  reference: string | null;
  failedAt: string;
  replayState: ReplayState;
  /** The record this job was replayed from, when it is a replay that failed. */
  replayOf: string | null;
}

export interface FailedJobFilters {
  queue?: string;
  reference?: string;
  page: number;
  limit: number;
}

interface FailedJobRow extends Omit<FailedJob, "failedAt" | "replayState" | "replayOf"> {
  failed_at: string;
  replay_state: ReplayState;
  replay_of: string | null;
}

const toJob = ({ failed_at, replay_state, replay_of, ...row }: FailedJobRow): FailedJob => ({
  ...row,
  failedAt: failed_at,
  replayState: replay_state,
  replayOf: replay_of,
});

export async function listFailedJobs(filters: FailedJobFilters) {
  const result = await request<{
    data: FailedJobRow[];
    total: number;
    queues: { queue: string; count: number }[];
  }>("/admin/system/failed-messages", { query: { ...filters } });
  return { rows: result.data.map(toJob), total: result.total, queues: result.queues };
}

/** The saved content of one failed job, with hidden values. Viewing it is recorded in the audit log. */
export async function getFailedJobPayload(id: string) {
  const data = await request<{ payload: unknown }>(
    `/admin/system/failed-messages/${encodeURIComponent(id)}`,
  );
  return data.payload;
}
