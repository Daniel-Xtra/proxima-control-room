import { DateText } from "@/shared/components/DateText";
import { useApiQuery } from "@/shared/hooks/useApiQuery";
import { t } from "@/shared/i18n/t";
import { getRiskRules, monitoringKeys } from "../api/monitoringApi";
import { describeRule } from "../model/monitoring";

/** When the rules last ran, and what makes each one fire. */
export function RuleSummary() {
  const { data } = useApiQuery(monitoringKeys.rules, getRiskRules);
  if (!data) return null;
  const { check, thresholds, rules } = data;

  return (
    <div className="flex flex-col gap-2">
      <output className="block text-sm text-ink">
        {check.lastSucceededAt ? (
          <>
            {t("monitoring.lastRun")} <DateText iso={check.lastSucceededAt} />
          </>
        ) : (
          t("monitoring.neverRun")
        )}
      </output>
      {check.status === "failed" ? (
        <p role="alert" className="m-0 rounded-md bg-danger-bg p-3 text-sm text-danger-text">
          {t("monitoring.runFailed")}
        </p>
      ) : null}
      <details className="rounded-lg border border-border bg-card px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-ink">
          {t("monitoring.rules.title")}
        </summary>
        <p className="mt-2 mb-2 text-sm text-muted-text">
          {t("monitoring.rules.hint", { hours: thresholds.lookbackHours })}
        </p>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {rules.map(({ code }) => (
            <li key={code} className="text-sm text-ink">
              <span className="font-medium">{t(`monitoring.rule.${code}`)}: </span>
              {describeRule(code, thresholds)}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
