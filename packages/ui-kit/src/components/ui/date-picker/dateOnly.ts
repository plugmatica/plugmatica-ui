/** Calendar dates have no timezone. Never serialize them through UTC. */
export function dateOnlyFromDate(value: Date): string {
  if (!Number.isFinite(value.getTime())) return "";
  return `${String(value.getFullYear()).padStart(4, "0")}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

/** Reject malformed/overflow dates rather than silently changing the day. */
export function dateOnlyToDate(value: unknown): Date | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return undefined;
  const date = new Date(`${value}T00:00:00`);
  return dateOnlyFromDate(date) === value ? date : undefined;
}
