import type { ProviderHealth, ProviderId } from "../api/healthApi";

export const PROVIDERS: readonly ProviderId[] = ["coralpay", "vfd", "sterling", "payrep"];

export type ProviderProblem = "notConfigured" | "connection" | "signIn" | "other";

/** Why a provider check failed, or null when it passed. */
export function providerProblem({ status, checks }: ProviderHealth): ProviderProblem | null {
  if (status === "healthy") return null;
  if (checks.configuration === "missing") return "notConfigured";
  if (checks.connectivity === "failed") return "connection";
  if (checks.authentication === "failed") return "signIn";
  return "other";
}

/** The server's own words about a failed check, when it sent any. */
export function providerMessage({ checks }: ProviderHealth): string | null {
  return checks.error ?? checks.message ?? checks.api?.message ?? null;
}

/** "2487s" as "41 min". Anything else is shown as it arrived. */
export function formatUptime(uptime: string): string {
  const match = /^(\d+)s$/.exec(uptime);
  if (!match) return uptime;
  const seconds = Number(match[1]);
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3_600);
  const minutes = Math.floor((seconds % 3_600) / 60);
  if (days > 0) return `${days} d ${hours} h`;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min`;
  return `${seconds} s`;
}
