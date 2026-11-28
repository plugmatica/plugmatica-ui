const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const OFFSET_DATETIME = /(?:Z|[+-]\d{2}:?\d{2})$/i;

/**
 * Parse a public chart time value without allowing browser-dependent ambiguous
 * local date-time strings. Calendar dates are interpreted as local calendar
 * midnights so `YYYY-MM-DD` never shifts to the previous day in negative
 * timezones. Date-time strings must carry an explicit `Z` or UTC offset.
 */
export function chartTimeValue(value: unknown): number | null {
  if (value instanceof Date) {
    const timestamp = value.getTime();
    return Number.isFinite(timestamp) ? timestamp : null;
  }
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  const dateOnly = DATE_ONLY.exec(trimmed);
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }
    return date.getTime();
  }

  // Do not let `new Date("2026-06-08T09:00")` acquire a different meaning
  // depending on the browser/runtime timezone. Instants must be explicit.
  if (/[T\s]\d{2}:\d{2}/.test(trimmed) && !OFFSET_DATETIME.test(trimmed)) {
    return null;
  }

  const timestamp = Date.parse(trimmed);
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function isDateOnlyValue(value: unknown): value is string {
  return typeof value === "string" && DATE_ONLY.test(value.trim());
}

export function dateOnlyParts(value: string): [number, number, number] | null {
  const match = DATE_ONLY.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }
  return [year, month, day];
}
