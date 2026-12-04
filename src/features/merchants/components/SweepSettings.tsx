import { DateText } from "@/shared/components/DateText";
import { KeyValueList } from "@/shared/components/KeyValueList";
import { MoneyText } from "@/shared/components/MoneyText";
import { SectionCard } from "@/shared/components/SectionCard";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { t } from "@/shared/i18n/t";
import { humanize, NO_VALUE } from "@/shared/lib/format";
import type { SweepConfig } from "../model/types";

function destination(config: SweepConfig) {
  if (config.destination === "pos_wallet") return t("merchants.sweeps.staysOnTerminal");
  const account = [config.destinationName, config.destinationNumber].filter(Boolean).join(" · ");
  return account || t("merchants.sweeps.businessWallet");
}

export function SweepSettings({ configs }: { configs: SweepConfig[] }) {
  if (configs.length === 0) {
    return (
      <SectionCard>
        <p className="m-0 text-sm text-muted-text">{t("merchants.sweeps.none")}</p>
      </SectionCard>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {configs.map((config, index) => (
        <SectionCard
          key={`${config.terminalName}-${index}`}
          title={
            config.terminalName
              ? t("merchants.sweeps.forTerminal", { name: config.terminalName })
              : t("merchants.sweeps.forBusiness")
          }
          actions={
            <StatusBadge
              tone={config.enabled ? "success" : "neutral"}
              label={t(`merchants.sweeps.${config.enabled ? "on" : "off"}`)}
            />
          }
        >
          <KeyValueList
            columns={3}
            items={[
              {
                label: t("merchants.sweeps.frequency"),
                value: (
                  <span className="inline-block first-letter:uppercase">
                    {humanize(config.frequency)}
                  </span>
                ),
              },
              { label: t("merchants.sweeps.day"), value: config.day ?? NO_VALUE },
              { label: t("merchants.sweeps.time"), value: config.time ?? NO_VALUE },
              {
                label: t("merchants.sweeps.minimum"),
                value:
                  config.minimumKobo === null ? NO_VALUE : <MoneyText kobo={config.minimumKobo} />,
              },
              { label: t("merchants.sweeps.destination"), value: destination(config) },
              {
                label: t("merchants.sweeps.last"),
                value: config.lastSweptAt ? <DateText iso={config.lastSweptAt} /> : NO_VALUE,
              },
            ]}
          />
        </SectionCard>
      ))}
    </div>
  );
}
