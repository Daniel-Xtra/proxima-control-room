/**
 * The admin access token. It lives in sessionStorage so a reload keeps the session but closing the tab ends it, and
 * falls back to memory when storage is blocked. The refresh token is not here: the API keeps it in an HttpOnly cookie
 * that no script can read.
 */
const KEY = "proxima.tokens";
let memory: string | null = null;

export function getAccessToken(): string | null {
  if (memory) return memory;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    memory = raw ? ((JSON.parse(raw) as { accessToken?: string }).accessToken ?? null) : null;
    // Sessions saved before the cookie also held the refresh token. Rewrite them without it.
    if (raw?.includes("refreshToken") && memory) setAccessToken(memory);
  } catch {
    memory = null;
  }
  return memory;
}

export function setAccessToken(accessToken: string) {
  memory = accessToken;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ accessToken }));
  } catch {
    // The session still works in memory when storage is blocked.
  }
}

export function clearTokens() {
  memory = null;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
