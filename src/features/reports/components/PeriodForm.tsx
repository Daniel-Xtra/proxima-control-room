import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { Label } from "@/shared/components/ui/Label";
import { t } from "@/shared/i18n/t";
import { lagosDay } from "@/shared/lib/dateRange";
import { periodProblem, type Period } from "../model/period";

interface PeriodFormProps {
  applied: Period;
  onApply: (period: Period) => void;
}

/** Dates take effect on submit, so typing a date does not run (and record) a report for every keystroke. */
export function PeriodForm({ applied, onApply }: PeriodFormProps) {
  const [draft, setDraft] = useState(applied);
  const problem = periodProblem(draft);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!problem) onApply(draft);
  };

  return (
    <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" onSubmit={submit} noValidate>
      {(["from", "to"] as const).map((end) => (
        <div key={end} className="w-full sm:w-44">
          <Label htmlFor={`report-${end}`}>{t(`reports.period.${end}`)}</Label>
          <Input
            id={`report-${end}`}
            type="date"
            className="mt-1"
            max={lagosDay()}
            value={draft[end]}
            onChange={(event) => setDraft({ ...draft, [end]: event.target.value })}
            aria-invalid={problem !== null}
            aria-describedby={problem ? "report-period-problem" : undefined}
          />
        </div>
      ))}
      <Button type="submit" disabled={problem !== null}>
        {t("reports.period.run")}
      </Button>
      {problem ? (
        <p id="report-period-problem" role="alert" className="m-0 w-full text-sm text-danger-text">
          {problem}
        </p>
      ) : null}
    </form>
  );
}
