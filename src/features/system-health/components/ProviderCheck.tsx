import { DateText } from "@/shared/components/DateText";
import { Button } from "@/shared/components/ui/Button";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { formatCount } from "@/shared/lib/format";
import { providerHealthQuery, type ProviderId } from "../api/healthApi";
import { providerMessage, providerProblem } from "../utils/health";
import { HealthBadge, type HealthState } from "./HealthBadge";

export function ProviderCheck({ id }: { id: ProviderId }) {
  const query = providerHealthQuery(id);
  const check = useApiQuery(query.queryKey, query.queryFn, { enabled: false, retry: query.retry });
  const result = check.data;

  let state: HealthState = "unchecked";
  if (check.isFetching) state = "checking";
  else if (check.isError) state = "unreachable";
  else if (result) state = result.status === "healthy" ? "healthy" : "unhealthy";

  // A result stays on screen only while it is the latest answer.
  const shown = state === "healthy" || state === "unhealthy" ? result : undefined;
  const problem = shown ? providerProblem(shown) : null;
  const message = shown && problem ? providerMessage(shown) : null;
  const name = t(`health.provider.${id}.name`);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border-soft px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1 basis-56">
        <p className="m-0 text-sm font-medium text-ink">{name}</p>
        <p className="m-0 text-xs text-muted-text">{t(`health.provider.${id}.use`)}</p>
        {shown ? (
          <p className="m-0 mt-1 text-xs text-muted-text">
            {t("health.checkedAt")} <DateText iso={shown.timestamp} />
            {shown.latencyMs === undefined
              ? null
              : ` · ${t("health.responseTime", { ms: formatCount(shown.latencyMs) })}`}
          </p>
        ) : null}
        {problem ? (
          <p className="m-0 mt-1 text-xs break-words text-danger-text">
            {t(`health.problem.${problem}`)}
            {message ? ` ${message}` : ""}
          </p>
        ) : null}
        {state === "unreachable" ? (
          <p className="m-0 mt-1 text-xs text-danger-text">{t("health.problem.noAnswer")}</p>
        ) : null}
      </div>
      <output className="shrink-0">
        <HealthBadge status={state} />
      </output>
      <Button
        variant="outline"
        size="sm"
        className="shrink-0 max-sm:ml-auto"
        disabled={check.isFetching}
        aria-label={t("health.checkProvider", { name })}
        onClick={() => void check.refetch()}
      >
        {result || check.isError ? t("health.checkAgain") : t("health.check")}
      </Button>
    </li>
  );
}
