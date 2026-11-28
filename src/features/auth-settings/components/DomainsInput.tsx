import { Plus, X } from "@phosphor-icons/react";
import { useState, type InputHTMLAttributes } from "react";
import { Button } from "@/shared/components/ui/Button";
import { Input } from "@/shared/components/ui/Input";
import { t } from "@/shared/i18n/t";
import { parseDomains } from "../model/settings";

interface DomainsInputProps extends Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "aria-describedby" | "aria-invalid"
> {
  /** One domain per line, as the form holds it. */
  value: string;
  ownDomain: string;
  onChange: (value: string) => void;
}

/** The allowed domains as removable tags. The admin's own cannot be removed, since that would lock them out. */
export function DomainsInput({ value, ownDomain, onChange, ...input }: DomainsInputProps) {
  const [text, setText] = useState("");
  const domains = parseDomains(value);

  const add = () => {
    if (!text.trim()) return;
    onChange(parseDomains(`${value}\n${text}`).join("\n"));
    setText("");
  };

  return (
    <div className="flex flex-col gap-2">
      {domains.length ? (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {domains.map((domain) => (
            <li
              key={domain}
              className="flex min-h-8 max-w-full items-center gap-1.5 rounded-full border border-border bg-surface-muted py-1 pr-1.5 pl-3 text-sm text-ink"
            >
              <span className="min-w-0 break-all">{domain}</span>
              {domain === ownDomain ? (
                <span className="shrink-0 rounded-full bg-info-bg px-2 py-0.5 text-xs text-info-text">
                  {t("authSettings.domains.yours")}
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={t("authSettings.domains.remove", { domain })}
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-muted-text hover:bg-card hover:text-ink"
                  onClick={() => onChange(domains.filter((item) => item !== domain).join("\n"))}
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-sm text-warning-text">{t("authSettings.domains.none")}</p>
      )}
      <div className="flex gap-2">
        <Input
          {...input}
          className="h-10 min-w-0 flex-1"
          placeholder={t("authSettings.domains.placeholder")}
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={add}
          onKeyDown={(event) => {
            // Enter adds the domain instead of saving the whole form.
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button variant="outline" disabled={!text.trim()} onClick={add}>
          <Plus aria-hidden="true" />
          {t("authSettings.domains.add")}
        </Button>
      </div>
    </div>
  );
}
