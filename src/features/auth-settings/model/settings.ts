import type { MessageKey } from "@/shared/i18n/t";

export type NumberKey =
  | "max_failed_logins"
  | "lockout_minutes"
  | "invite_ttl_hours"
  | "session_idle_minutes"
  | "session_absolute_hours"
  | "step_up_minutes"
  | "mfa_max_failed"
  | "mfa_lockout_minutes"
  | "mfa_challenge_ttl_seconds"
  | "mfa_email_code_minutes"
  | "mfa_email_code_cooldown_seconds";

export type SwitchKey = "require_session" | "mfa_enforced" | "mfa_email_code_enabled";

/** The editable settings, named as the API names them. */
export type AuthSettings = Record<NumberKey, number> &
  Record<SwitchKey, boolean> & {
    allowed_email_domains: string[];
    mfa_issuer: string;
  };

export type SettingKey = keyof AuthSettings;

/** What the form holds: text as typed, so a field can be empty while it is being edited. */
export type Draft = Record<NumberKey, string> &
  Record<SwitchKey, boolean> & { allowed_email_domains: string; mfa_issuer: string };

/** The server's limits for each number. */
export const LIMITS: Record<NumberKey, { min: number; max: number }> = {
  max_failed_logins: { min: 3, max: 20 },
  lockout_minutes: { min: 1, max: 1440 },
  invite_ttl_hours: { min: 1, max: 720 },
  session_idle_minutes: { min: 1, max: 240 },
  session_absolute_hours: { min: 1, max: 168 },
  step_up_minutes: { min: 1, max: 60 },
  mfa_max_failed: { min: 3, max: 20 },
  mfa_lockout_minutes: { min: 1, max: 1440 },
  mfa_challenge_ttl_seconds: { min: 60, max: 3600 },
  mfa_email_code_minutes: { min: 1, max: 30 },
  mfa_email_code_cooldown_seconds: { min: 10, max: 3600 },
};

export type SettingField =
  | { kind: "number"; key: NumberKey }
  | { kind: "switch"; key: SwitchKey }
  | { kind: "issuer"; key: "mfa_issuer" }
  | { kind: "domains"; key: "allowed_email_domains" };

export type SectionId = "signIn" | "sessions" | "twoFactor" | "emailCodes";

export const SECTIONS: { id: SectionId; fields: SettingField[] }[] = [
  {
    id: "signIn",
    fields: [
      { kind: "domains", key: "allowed_email_domains" },
      { kind: "number", key: "max_failed_logins" },
      { kind: "number", key: "lockout_minutes" },
      { kind: "number", key: "invite_ttl_hours" },
    ],
  },
  {
    id: "sessions",
    fields: [
      { kind: "switch", key: "require_session" },
      { kind: "number", key: "session_idle_minutes" },
      { kind: "number", key: "session_absolute_hours" },
      { kind: "number", key: "step_up_minutes" },
    ],
  },
  {
    id: "twoFactor",
    fields: [
      { kind: "switch", key: "mfa_enforced" },
      { kind: "number", key: "mfa_max_failed" },
      { kind: "number", key: "mfa_lockout_minutes" },
      { kind: "number", key: "mfa_challenge_ttl_seconds" },
      { kind: "issuer", key: "mfa_issuer" },
    ],
  },
  {
    id: "emailCodes",
    fields: [
      { kind: "switch", key: "mfa_email_code_enabled" },
      { kind: "number", key: "mfa_email_code_minutes" },
      { kind: "number", key: "mfa_email_code_cooldown_seconds" },
    ],
  },
];

/** How the sections are split into two columns of about the same height. */
export const COLUMNS: SectionId[][] = [
  ["signIn", "sessions"],
  ["twoFactor", "emailCodes"],
];

/** Shown after a number, so the label does not need to say it. Counts of tries have none. */
export const UNITS: Partial<Record<NumberKey, MessageKey>> = {
  lockout_minutes: "authSettings.unit.minutes",
  invite_ttl_hours: "authSettings.unit.hours",
  session_idle_minutes: "authSettings.unit.minutes",
  session_absolute_hours: "authSettings.unit.hours",
  step_up_minutes: "authSettings.unit.minutes",
  mfa_lockout_minutes: "authSettings.unit.minutes",
  mfa_challenge_ttl_seconds: "authSettings.unit.seconds",
  mfa_email_code_minutes: "authSettings.unit.minutes",
  mfa_email_code_cooldown_seconds: "authSettings.unit.seconds",
};

const FIELDS = SECTIONS.flatMap((section) => section.fields);
const DOMAIN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

export const labelKey = (key: SettingKey): MessageKey => `authSettings.field.${key}`;
export const helpKey = (key: SettingKey): MessageKey => `authSettings.help.${key}`;

/** Reads domains typed one per line or separated by commas, the way the server tidies them. */
export function parseDomains(text: string): string[] {
  const domains = text
    .split(/[\s,;]+/)
    .map((part) => part.toLowerCase().replace(/^@/, ""))
    .filter(Boolean);
  return [...new Set(domains)];
}

export function toDraft(settings: AuthSettings): Draft {
  return Object.fromEntries(
    FIELDS.map((field) => {
      const value = settings[field.key];
      if (Array.isArray(value)) return [field.key, value.join("\n")];
      return [field.key, field.kind === "number" ? String(value) : value];
    }),
  ) as Draft;
}

export function fromDraft(draft: Draft): AuthSettings {
  return Object.fromEntries(
    FIELDS.map((field) => {
      if (field.kind === "number") return [field.key, Number(draft[field.key])];
      if (field.kind === "domains") return [field.key, parseDomains(draft[field.key])];
      if (field.kind === "issuer") return [field.key, draft[field.key].trim()];
      return [field.key, draft[field.key]];
    }),
  ) as AuthSettings;
}

export interface Problem {
  message: MessageKey;
  values?: Record<string, string | number>;
}

/**
 * Everything that stops a save, by field. Includes the server's rules, and one it does not check: an admin must not
 * remove their own email domain, because that would sign them out for good.
 */
export function findProblems(draft: Draft, ownEmail: string): Partial<Record<SettingKey, Problem>> {
  const problems: Partial<Record<SettingKey, Problem>> = {};
  const next = fromDraft(draft);

  for (const field of FIELDS) {
    if (field.kind !== "number") continue;
    const { min, max } = LIMITS[field.key];
    const value = next[field.key];
    if (!/^\d+$/.test(draft[field.key].trim()) || value < min || value > max) {
      problems[field.key] = { message: "authSettings.error.range", values: { min, max } };
    }
  }
  if (
    !problems.session_idle_minutes &&
    !problems.session_absolute_hours &&
    next.session_idle_minutes >= next.session_absolute_hours * 60
  ) {
    problems.session_idle_minutes = { message: "authSettings.error.idle" };
  }
  if (
    !problems.mfa_email_code_minutes &&
    !problems.mfa_challenge_ttl_seconds &&
    next.mfa_email_code_minutes * 60 > next.mfa_challenge_ttl_seconds
  ) {
    problems.mfa_email_code_minutes = { message: "authSettings.error.emailCode" };
  }
  if (!next.mfa_issuer || next.mfa_issuer.length > 64) {
    problems.mfa_issuer = { message: "authSettings.error.issuer" };
  }

  const domains = next.allowed_email_domains;
  const invalid = domains.find((domain) => domain.length > 253 || !DOMAIN.test(domain));
  const own = ownEmail.slice(ownEmail.lastIndexOf("@") + 1).toLowerCase();
  if (invalid) {
    problems.allowed_email_domains = {
      message: "authSettings.error.domain",
      values: { domain: invalid },
    };
  } else if (domains.length && !domains.includes(own)) {
    problems.allowed_email_domains = {
      message: "authSettings.error.ownDomain",
      values: { domain: own },
    };
  }
  return problems;
}

/** The settings that differ, so only those are sent and the admin can check them before saving. */
export function changedKeys(current: AuthSettings, next: AuthSettings): SettingKey[] {
  return FIELDS.map((field) => field.key).filter(
    (key) => JSON.stringify(current[key]) !== JSON.stringify(next[key]),
  );
}

/** Changes that make signing in less safe, or can stop other admins getting in. */
export function riskWarnings(current: AuthSettings, next: AuthSettings): MessageKey[] {
  const warnings: MessageKey[] = [];
  if (current.require_session && !next.require_session) {
    warnings.push("authSettings.warn.sessionOff");
  }
  if (current.mfa_enforced && !next.mfa_enforced) warnings.push("authSettings.warn.mfaOff");
  if (!current.mfa_enforced && next.mfa_enforced) warnings.push("authSettings.warn.mfaOn");
  if (current.allowed_email_domains.length && !next.allowed_email_domains.length) {
    warnings.push("authSettings.warn.anyDomain");
  } else if (current.allowed_email_domains.some((d) => !next.allowed_email_domains.includes(d))) {
    warnings.push("authSettings.warn.domainRemoved");
  }
  return warnings;
}

/** The server's defaults, shown before a reset so the admin sees what will change. */
export const DEFAULT_SETTINGS: AuthSettings = {
  step_up_minutes: 5,
  session_absolute_hours: 8,
  session_idle_minutes: 15,
  mfa_challenge_ttl_seconds: 300,
  require_session: true,
  mfa_enforced: false,
  max_failed_logins: 5,
  lockout_minutes: 15,
  mfa_max_failed: 5,
  mfa_lockout_minutes: 15,
  mfa_email_code_enabled: true,
  mfa_email_code_minutes: 5,
  mfa_email_code_cooldown_seconds: 60,
  invite_ttl_hours: 72,
  allowed_email_domains: ["proximaforte.com"],
  mfa_issuer: "Proxima Admin",
};
