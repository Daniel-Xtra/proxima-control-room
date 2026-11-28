import { request } from "@/shared/api/client";
import { SECTIONS, type AuthSettings } from "../model/settings";

export interface AuthSettingsRecord {
  settings: AuthSettings;
  updatedBy: string | null;
  updatedAt: string | null;
}

type Row = AuthSettings & {
  updated_by_admin: string | null;
  updated_by_admin_name?: string | null;
  updated_at?: string | null;
};

const PATH = "/admin/auth-settings";

function toRecord(row: Row): AuthSettingsRecord {
  const settings = Object.fromEntries(
    SECTIONS.flatMap((section) => section.fields).map(({ key }) => [key, row[key]]),
  ) as AuthSettings;
  return {
    settings,
    updatedBy: row.updated_by_admin_name ?? row.updated_by_admin ?? null,
    updatedAt: row.updated_at ?? null,
  };
}

export async function getAuthSettings() {
  return toRecord(await request<Row>(PATH));
}

/** Needs a fresh authenticator step-up. The reason goes into the audit log. */
export async function saveAuthSettings(changes: Partial<AuthSettings>, reason: string) {
  await request<Row>(PATH, { method: "PUT", body: { ...changes, reason } });
}

/** Needs a fresh authenticator step-up. */
export async function resetAuthSettings(reason: string) {
  await request<Row>(`${PATH}/reset-to-defaults`, { method: "POST", body: { reason } });
}

export async function clearAuthSettingsCache(reason: string) {
  await request(`${PATH}/clear-cache`, { method: "POST", body: { reason } });
}
