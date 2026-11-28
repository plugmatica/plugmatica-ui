/** Default locale used when callers do not provide a usable locale. */
export const DEFAULT_LOCALE = "en-GB";

/**
 * Canonicalizes a locale identifier using the platform Intl implementation.
 * @param locale Locale identifier to normalize.
 * @returns The canonical locale, or `null` when the input is empty or invalid.
 */
export function normalizeLocale(locale?: string | null): string | null {
  if (!locale?.trim()) return null;
  const candidate = locale.trim().replace(/_/g, "-");
  try {
    return Intl.getCanonicalLocales(candidate)[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * Builds the ordered locale fallback chain for a requested and default locale.
 * @param locale Preferred locale.
 * @param defaultLocale Locale used as the final fallback.
 * @returns Canonical locale candidates from most to least specific.
 */
export function localeChain(
  locale?: string | null,
  defaultLocale = DEFAULT_LOCALE,
): string[] {
  const fallback = normalizeLocale(defaultLocale) ?? DEFAULT_LOCALE;
  const normalized = normalizeLocale(locale) ?? fallback;
  const chain: string[] = [];

  const push = (value: string | null) => {
    if (value && !chain.includes(value)) chain.push(value);
  };

  const pushHierarchy = (value: string) => {
    const parts = value.split("-");
    for (let length = parts.length; length >= 1; length -= 1) {
      push(parts.slice(0, length).join("-"));
    }
  };

  pushHierarchy(normalized);
  pushHierarchy(fallback);

  return chain;
}

/**
 * Resolves the first candidate locale supported by the runtime.
 * @param candidates Preferred locale candidates in priority order.
 * @param supportedLocales Locales allowed by the runtime.
 * @param defaultLocale Locale returned when no candidate is supported.
 * @returns The resolved supported locale or normalized default locale.
 */
export function resolveLocale(
  candidates: Array<string | null | undefined>,
  supportedLocales: readonly string[],
  defaultLocale = DEFAULT_LOCALE,
): string {
  const normalizedSupported = new Map<string, string>();
  for (const locale of supportedLocales) {
    const normalized = normalizeLocale(locale);
    if (normalized) normalizedSupported.set(normalized, locale);
  }

  // A missing/unsupported first preference must not select the default
  // before a later, supported preference has been considered. Expand each
  // requested locale's parents first, and use the runtime default only once
  // *after* every requested language has been checked.
  for (const candidate of candidates) {
    const normalized = normalizeLocale(candidate);
    if (!normalized) continue;
    for (const locale of localeChain(normalized, normalized)) {
      if (normalizedSupported.has(locale)) return locale;
    }
  }

  const fallback = normalizeLocale(defaultLocale) ?? DEFAULT_LOCALE;
  for (const locale of localeChain(fallback, fallback)) {
    if (normalizedSupported.has(locale)) return locale;
  }

  return fallback;
}

/**
 * Reads the browser's preferred locale list when a browser environment exists.
 * @returns Unique browser locale preferences, or an empty array outside the browser.
 */
export function browserLocales(): string[] {
  if (typeof navigator === "undefined") return [];
  return Array.from(
    new Set([navigator.language, ...(navigator.languages ?? [])]),
  ).filter(Boolean);
}
