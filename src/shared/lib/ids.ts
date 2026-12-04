const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** A database id: a UUID or a bare number. Business references are neither. */
export function isInternalId(value: string): boolean {
  return UUID.test(value) || /^\d{1,9}$/.test(value);
}

const isIdKey = (key: string) => key === "id" || key.endsWith("_id") || /[a-z]Ids?$/.test(key);

/** A copy of recorded data with every internal id field and UUID value taken out. */
export function withoutIds(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutIds).filter((item) => item !== undefined);
  if (typeof value === "string") return UUID.test(value) ? undefined : value;
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !isIdKey(key) && !key.endsWith("_ids"))
      .map(([key, inner]) => [key, withoutIds(inner)] as const)
      .filter(([, inner]) => inner !== undefined),
  );
}
