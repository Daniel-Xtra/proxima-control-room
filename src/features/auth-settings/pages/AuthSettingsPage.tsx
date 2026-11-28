import { ArrowClockwise, ArrowCounterClockwise } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { useCurrentUser } from "@/features/auth";
import { ActionDialog } from "@/shared/components/ActionDialog";
import { AsyncBody } from "@/shared/components/AsyncBody";
import { DateText } from "@/shared/components/DateText";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/components/ui/Button";
import { t } from "@/shared/i18n/t";
import {
  clearAuthSettingsCache,
  resetAuthSettings,
  saveAuthSettings,
  type AuthSettingsRecord,
} from "../api/authSettingsApi";
import { authSettingsKeys, useAuthSettings } from "../api/queries";
import { ChangeList } from "../components/ChangeList";
import { SettingInput } from "../components/SettingInput";
import { SettingsSection } from "../components/SettingsSection";
import {
  changedKeys,
  COLUMNS,
  DEFAULT_SETTINGS,
  findProblems,
  fromDraft,
  riskWarnings,
  SECTIONS,
  toDraft,
  type AuthSettings,
  type Draft,
} from "../model/settings";

function Heading({ actions }: { actions?: ReactNode }) {
  return (
    <PageHeader
      title={t("authSettings.title")}
      crumbs={[{ label: t("nav.group.settings") }, { label: t("authSettings.title") }]}
      description={t("authSettings.description")}
      actions={actions}
      actionsBesideTitle
    />
  );
}

/** How admins sign in to this console. */
export function AuthSettingsPage() {
  const query = useAuthSettings();
  // The page actions need the loaded settings, so the form draws the heading once it has them.
  if (query.data) return <SettingsForm record={query.data} />;
  return (
    <>
      <Heading />
      <AsyncBody query={query}>{() => null}</AsyncBody>
    </>
  );
}

function Impact({
  current,
  next,
  lead,
}: {
  current: AuthSettings;
  next: AuthSettings;
  lead: string;
}) {
  return (
    <>
      <p className="m-0">{lead}</p>
      <ChangeList keys={changedKeys(current, next)} current={current} next={next} />
      {riskWarnings(current, next).map((warning) => (
        <p key={warning} className="m-0 mt-2 font-medium">
          {t(warning)}
        </p>
      ))}
    </>
  );
}

function SettingsForm({ record }: { record: AuthSettingsRecord }) {
  const queryClient = useQueryClient();
  const user = useCurrentUser();
  const current = record.settings;
  const [draft, setDraft] = useState<Draft>(() => toDraft(current));
  const [dialog, setDialog] = useState<"save" | "reset" | "cache" | null>(null);

  // Start the form again when the saved settings change. Remounting would close a dialog still showing its result.
  const saved = JSON.stringify(current);
  const [loaded, setLoaded] = useState(saved);
  if (loaded !== saved) {
    setLoaded(saved);
    setDraft(toDraft(current));
  }

  const next = fromDraft(draft);
  const problems = findProblems(draft, user.email);
  const changes = changedKeys(current, next);
  const valid = Object.keys(problems).length === 0;
  // The defaults only allow one email domain, so resetting could shut this admin out.
  const resetBlocked =
    "allowed_email_domains" in findProblems(toDraft(DEFAULT_SETTINGS), user.email);
  const isDefault = changedKeys(current, DEFAULT_SETTINGS).length === 0;

  const refresh = () => queryClient.invalidateQueries({ queryKey: authSettingsKeys.current });
  const close = (open: boolean) => !open && setDialog(null);

  const ownDomain = user.email.slice(user.email.lastIndexOf("@") + 1).toLowerCase();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (valid && changes.length) setDialog("save");
      }}
      noValidate
    >
      <Heading
        actions={
          <>
            <Button variant="outline" onClick={() => setDialog("cache")}>
              <ArrowClockwise aria-hidden="true" />
              {t("authSettings.clearCache")}
            </Button>
            <Button
              variant="outline"
              disabled={resetBlocked || isDefault}
              aria-describedby={resetBlocked ? "auth-settings-reset-blocked" : undefined}
              onClick={() => setDialog("reset")}
            >
              <ArrowCounterClockwise aria-hidden="true" />
              {t("authSettings.reset")}
            </Button>
          </>
        }
      />
      {record.updatedBy && record.updatedAt ? (
        <p className="m-0 mb-3 text-sm text-muted-text">
          {t("authSettings.updatedBy", { name: record.updatedBy })}{" "}
          <DateText iso={record.updatedAt} />
        </p>
      ) : null}
      {resetBlocked ? (
        <p id="auth-settings-reset-blocked" className="m-0 mb-3 text-xs text-muted-text">
          {t("authSettings.reset.blocked")}
        </p>
      ) : null}

      <div className="grid items-start gap-4 xl:grid-cols-2">
        {COLUMNS.map((ids) => (
          <div key={ids.join()} className="flex min-w-0 flex-col gap-4">
            {SECTIONS.filter((section) => ids.includes(section.id)).map((section) => (
              <SettingsSection key={section.id} id={section.id}>
                {section.fields.map((field) => (
                  <SettingInput
                    key={field.key}
                    field={field}
                    draft={draft}
                    problem={problems[field.key]}
                    edited={changes.includes(field.key)}
                    ownDomain={ownDomain}
                    onChange={(change) => setDraft((value) => ({ ...value, ...change }))}
                  />
                ))}
              </SettingsSection>
            ))}
          </div>
        ))}
      </div>

      {/* An emptied or mistyped field counts as a change too, so the bar and its Discard are always there to undo it. */}
      {changes.length || !valid ? (
        <div className="card sticky bottom-3 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 border-border-strong p-3 shadow-[var(--shadow-card)]">
          <output className="min-w-0 text-sm">
            <span className="font-medium text-ink">
              {t("authSettings.unsaved", { count: changes.length })}
            </span>
            {valid ? null : <span className="block text-danger-text">{t("authSettings.fix")}</span>}
          </output>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setDraft(toDraft(current))}>
              {t("authSettings.discard")}
            </Button>
            <Button type="submit" disabled={!valid || changes.length === 0}>
              {t("authSettings.save")}
            </Button>
          </div>
        </div>
      ) : null}

      <ActionDialog
        open={dialog === "save"}
        onOpenChange={close}
        title={t("authSettings.save.title")}
        impact={<Impact current={current} next={next} lead={t("authSettings.save.impact")} />}
        confirmLabel={t("authSettings.save")}
        onConfirm={async ({ reason }) => {
          await saveAuthSettings(
            Object.fromEntries(changes.map((key) => [key, next[key]])),
            reason,
          );
          await refresh();
          return t("authSettings.saved");
        }}
      />
      <ActionDialog
        open={dialog === "reset"}
        onOpenChange={close}
        title={t("authSettings.reset")}
        impact={
          <Impact current={current} next={DEFAULT_SETTINGS} lead={t("authSettings.reset.impact")} />
        }
        confirmLabel={t("authSettings.reset")}
        destructive
        onConfirm={async ({ reason }) => {
          await resetAuthSettings(reason);
          await refresh();
          return t("authSettings.reset.done");
        }}
      />
      <ActionDialog
        open={dialog === "cache"}
        onOpenChange={close}
        title={t("authSettings.clearCache")}
        impact={t("authSettings.cache.impact")}
        confirmLabel={t("authSettings.clearCache")}
        requireTotp={false}
        onConfirm={async ({ reason }) => {
          await clearAuthSettingsCache(reason);
          await refresh();
          return t("authSettings.cache.done");
        }}
      />
    </form>
  );
}
