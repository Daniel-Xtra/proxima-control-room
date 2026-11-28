import { Clock, EnvelopeSimple, ShieldCheck, SignIn, type Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { t } from "@/shared/i18n/t";
import type { SectionId } from "../model/settings";

const ICONS: Record<SectionId, Icon> = {
  signIn: SignIn,
  sessions: Clock,
  twoFactor: ShieldCheck,
  emailCodes: EnvelopeSimple,
};

/** A card of related settings, one per row. */
export function SettingsSection({ id, children }: { id: SectionId; children: ReactNode }) {
  const Glyph = ICONS[id];
  const headingId = `auth-section-${id}`;
  return (
    <section aria-labelledby={headingId} className="card min-w-0 overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border-soft px-4 py-3.5">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-info-bg text-primary"
        >
          <Glyph className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id={headingId} className="m-0 font-heading text-base font-semibold text-ink">
            {t(`authSettings.section.${id}`)}
          </h2>
          <p className="m-0 text-xs text-muted-text">{t(`authSettings.section.${id}.help`)}</p>
        </div>
      </div>
      <div className="divide-y divide-border-soft">{children}</div>
    </section>
  );
}
