import { NO_VALUE } from "@/shared/lib/format";

/** A value with a quieter second line under it. */
export function Lines({ main, sub }: { main: string | null; sub?: string | null }) {
  return (
    <div>
      <p className="m-0">{main || NO_VALUE}</p>
      {sub ? <p className="tabular m-0 text-xs text-muted-text">{sub}</p> : null}
    </div>
  );
}
