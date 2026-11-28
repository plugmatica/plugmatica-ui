import type { ScopedI18nFormatApi } from "./types";

/**
 * Internal factory shared by runtime and fallback scoped APIs.
 *
 * Keeping locale-aware formatting in one place prevents fallback implementations
 * from drifting whenever ScopedI18nFormatApi grows.
 *
 * @param locale Callback returning the locale active at formatting time.
 * @returns Locale-aware date, number, currency, relative-time, and list formatters.
 */
export function createScopedFormatApi(
  locale: () => string,
): ScopedI18nFormatApi {
  return {
    date(value, options) {
      return new Intl.DateTimeFormat(locale(), options).format(new Date(value));
    },
    dateTime(value, options) {
      return new Intl.DateTimeFormat(locale(), {
        dateStyle: "medium",
        timeStyle: "short",
        ...options,
      }).format(new Date(value));
    },
    number(value, options) {
      return new Intl.NumberFormat(locale(), options).format(value);
    },
    currency(value, currency, options) {
      return new Intl.NumberFormat(locale(), {
        style: "currency",
        currency,
        ...options,
      }).format(value);
    },
    percent(value, options) {
      return new Intl.NumberFormat(locale(), {
        style: "percent",
        ...options,
      }).format(value);
    },
    bytes(value, options) {
      if (!Number.isFinite(value)) return String(value);

      const absolute = Math.abs(value);
      const units = ["B", "KB", "MB", "GB", "TB", "PB"] as const;
      let unitIndex = 0;
      let amount = absolute;

      while (amount >= 1024 && unitIndex < units.length - 1) {
        amount /= 1024;
        unitIndex += 1;
      }

      if (value < 0) amount *= -1;

      const formatted = new Intl.NumberFormat(locale(), {
        maximumFractionDigits: unitIndex === 0 ? 0 : 1,
        ...options,
      }).format(amount);

      return `${formatted} ${units[unitIndex]}`;
    },
    relativeTime(value, options) {
      const { now = Date.now(), ...intlOptions } = options ?? {};
      const deltaMs = new Date(value).getTime() - new Date(now).getTime();
      const absolute = Math.abs(deltaMs);
      const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
        ["year", 365 * 24 * 60 * 60 * 1000],
        ["month", 30 * 24 * 60 * 60 * 1000],
        ["week", 7 * 24 * 60 * 60 * 1000],
        ["day", 24 * 60 * 60 * 1000],
        ["hour", 60 * 60 * 1000],
        ["minute", 60 * 1000],
        ["second", 1000],
      ];
      const selected =
        units.find(([, size]) => absolute >= size) ??
        (["second", 1000] as const);
      const [unit, divisor] = selected;
      const amount = Math.round(deltaMs / divisor);

      return new Intl.RelativeTimeFormat(locale(), {
        numeric: "auto",
        ...intlOptions,
      }).format(amount, unit);
    },
    list(values, options) {
      return new Intl.ListFormat(locale(), options).format([...values]);
    },
  };
}
