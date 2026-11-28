import { Input } from "@/shared/components/ui/Input";
import { Label } from "@/shared/components/ui/Label";
import { Switch } from "@/shared/components/ui/Switch";
import { t } from "@/shared/i18n/t";
import { cn } from "@/shared/lib/cn";
import {
  helpKey,
  labelKey,
  LIMITS,
  UNITS,
  type Draft,
  type Problem,
  type SettingField,
} from "../model/settings";
import { DomainsInput } from "./DomainsInput";

interface SettingInputProps {
  field: SettingField;
  draft: Draft;
  problem?: Problem;
  /** Differs from what is saved. */
  edited: boolean;
  ownDomain: string;
  onChange: (changes: Partial<Draft>) => void;
}

/** One row: what the setting does on the left, its control on the right. */
export function SettingInput({
  field,
  draft,
  problem,
  edited,
  ownDomain,
  onChange,
}: SettingInputProps) {
  const id = `auth-setting-${field.key}`;
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const described = {
    id,
    "aria-describedby": problem ? `${helpId} ${errorId}` : helpId,
    "aria-invalid": problem ? true : undefined,
  };
  const unit = field.kind === "number" ? UNITS[field.key] : undefined;
  // Wide controls sit under their description; a switch or a number sits beside it.
  const stacked = field.kind === "domains" || field.kind === "issuer";

  return (
    <div className="px-4 py-3.5">
      <div
        className={cn(
          "flex gap-x-4 gap-y-2",
          stacked ? "flex-col" : "flex-wrap items-center justify-between",
        )}
      >
        <div className={cn("min-w-0", stacked ? null : "flex-[1_1_12rem]")}>
          <div className="flex flex-wrap items-center gap-2">
            <Label htmlFor={id}>{t(labelKey(field.key))}</Label>
            {edited ? (
              <span className="rounded-full bg-info-bg px-2 py-0.5 text-xs text-info-text">
                {t("authSettings.edited")}
              </span>
            ) : null}
          </div>
          <p id={helpId} className="m-0 mt-0.5 text-xs text-muted-text">
            {t(helpKey(field.key))}
          </p>
        </div>

        {field.kind === "switch" ? (
          <Switch
            {...described}
            checked={draft[field.key]}
            onCheckedChange={(checked) => onChange({ [field.key]: checked })}
          />
        ) : null}

        {field.kind === "number" ? (
          <div className="flex shrink-0 items-center gap-2">
            <Input
              {...described}
              type="number"
              inputMode="numeric"
              {...LIMITS[field.key]}
              className="tabular h-10 w-24 text-right"
              value={draft[field.key]}
              onChange={(event) => onChange({ [field.key]: event.target.value })}
            />
            <span className="w-16 text-sm text-muted-text">{unit ? t(unit) : null}</span>
          </div>
        ) : null}

        {field.kind === "issuer" ? (
          <Input
            {...described}
            className="h-10"
            maxLength={64}
            value={draft[field.key]}
            onChange={(event) => onChange({ [field.key]: event.target.value })}
          />
        ) : null}

        {field.kind === "domains" ? (
          <DomainsInput
            {...described}
            value={draft[field.key]}
            ownDomain={ownDomain}
            onChange={(value) => onChange({ [field.key]: value })}
          />
        ) : null}
      </div>
      {problem ? (
        <p id={errorId} role="alert" className="m-0 mt-2 text-sm text-danger-text">
          {t(problem.message, problem.values)}
        </p>
      ) : null}
    </div>
  );
}
