import type { ChartDateDisplay, DataVizValueFormat } from "./types";
import {
  chartTimeValue,
  dateOnlyParts,
  isDateOnlyValue,
} from "./internal/time";

export function formatDataVizValue(
  value: string | number,
  format?: DataVizValueFormat,
  locale?: string,
): string {
  if (typeof value === "string") return value;
  if (!Number.isFinite(value)) return "—";

  switch (format?.type) {
    case undefined:
      return numberFormat(locale).format(value);
    case "integer":
      return numberFormat(locale, {
        maximumFractionDigits: 0,
        notation: format.notation,
      }).format(value);
    case "number":
      return numberFormat(locale, {
        notation: format.notation,
        minimumFractionDigits: format.minimumFractionDigits,
        maximumFractionDigits: format.maximumFractionDigits,
      }).format(value);
    case "percent": {
      const normalized =
        (format.input ?? "percent") === "percent" ? value / 100 : value;
      return numberFormat(locale, {
        style: "percent",
        maximumFractionDigits: format.maximumFractionDigits ?? 1,
      }).format(normalized);
    }
    case "currency":
      return numberFormat(locale, {
        style: "currency",
        currency: format.currency,
        notation: format.notation,
        maximumFractionDigits: format.maximumFractionDigits,
      }).format(value);
    case "duration":
      return formatDuration(value, format.unit, locale);
  }
}

export function formatChartDate(
  value: string | number | Date,
  display: ChartDateDisplay = "date-medium",
  locale?: string,
): string {
  const dateOnly = isDateOnlyValue(value) ? dateOnlyParts(value) : null;
  const timestamp = dateOnly
    ? Date.UTC(dateOnly[0], dateOnly[1] - 1, dateOnly[2])
    : chartTimeValue(value);
  if (timestamp === null) return String(value);
  const date = new Date(timestamp);

  const options: Intl.DateTimeFormatOptions =
    display === "date-short"
      ? { dateStyle: "short" }
      : display === "date-medium"
        ? { dateStyle: "medium" }
        : display === "day-month-short"
          ? { day: "numeric", month: "short" }
          : display === "month-short"
            ? { month: "short" }
            : display === "month-year"
              ? { month: "short", year: "numeric" }
              : display === "year"
                ? { year: "numeric" }
                : { hour: "2-digit", minute: "2-digit" };

  const resolvedOptions = dateOnly ? { ...options, timeZone: "UTC" } : options;
  try {
    return new Intl.DateTimeFormat(locale, resolvedOptions).format(date);
  } catch {
    return new Intl.DateTimeFormat(undefined, resolvedOptions).format(date);
  }
}

function formatDuration(
  value: number,
  inputUnit: Extract<DataVizValueFormat, { type: "duration" }>["unit"],
  locale?: string,
): string {
  const unitMilliseconds = {
    millisecond: 1,
    second: 1_000,
    minute: 60_000,
    hour: 3_600_000,
  } as const;
  const milliseconds = value * unitMilliseconds[inputUnit];
  const absoluteMilliseconds = Math.abs(milliseconds);
  const [displayValue, displayUnit] =
    absoluteMilliseconds >= 3_600_000
      ? [milliseconds / 3_600_000, "hour"]
      : absoluteMilliseconds >= 60_000
        ? [milliseconds / 60_000, "minute"]
        : absoluteMilliseconds >= 1_000
          ? [milliseconds / 1_000, "second"]
          : [milliseconds, "millisecond"];

  return numberFormat(locale, {
    style: "unit",
    unit: displayUnit,
    unitDisplay: "short",
    maximumFractionDigits: displayUnit === "millisecond" ? 0 : 1,
  }).format(displayValue);
}

function numberFormat(
  locale?: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale, options);
  } catch {
    // A malformed locale/currency should not make a dashboard unrenderable.
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
  }
}
