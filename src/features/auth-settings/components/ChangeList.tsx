import { t } from "@/shared/i18n/t";
import { labelKey, type AuthSettings, type SettingKey } from "../model/settings";

function show(value: AuthSettings[SettingKey]) {
  if (typeof value === "boolean") return t(value ? "authSettings.on" : "authSettings.off");
  if (Array.isArray(value)) return value.length ? value.join(", ") : t("authSettings.anyDomain");
  return String(value);
}

interface ChangeListProps {
  keys: SettingKey[];
  current: AuthSettings;
  next: AuthSettings;
}

/** Old and new values, so the admin checks them before confirming. */
export function ChangeList({ keys, current, next }: ChangeListProps) {
  return (
    <ul className="m-0 mt-2 list-none p-0">
      {keys.map((key) => (
        <li key={key} className="break-words">
          {t("authSettings.change", {
            name: t(labelKey(key)),
            from: show(current[key]),
            to: show(next[key]),
          })}
        </li>
      ))}
    </ul>
  );
}
