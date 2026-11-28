import { IntlMessageFormat } from "intl-messageformat";
import type { TranslationValues } from "./types";

const messageCache = new Map<string, IntlMessageFormat>();
const CACHE_LIMIT = 1000;

/**
 * Formats an ICU message into the string-returning Plugmatica translation contract.
 * @param message ICU message template.
 * @param locale Locale used by ICU formatting.
 * @param values Interpolation, pluralization, and select values.
 * @returns The formatted message text.
 */
export function formatIcuMessage(
  message: string,
  locale: string,
  values?: TranslationValues,
): string {
  const cacheKey = `${locale}\u0000${message}`;
  let formatter = messageCache.get(cacheKey);
  if (!formatter) {
    formatter = new IntlMessageFormat(message, locale);
    if (messageCache.size >= CACHE_LIMIT) {
      const first = messageCache.keys().next().value as string | undefined;
      if (first) messageCache.delete(first);
    }
    messageCache.set(cacheKey, formatter);
  }

  const result = formatter.format(
    values as Parameters<IntlMessageFormat["format"]>[0],
  );
  if (Array.isArray(result)) {
    return result
      .map((part) => {
        if (typeof part === "string" || typeof part === "number") {
          return String(part);
        }
        throw new Error(
          "Rich-text ICU output is not supported by the string-returning t() API.",
        );
      })
      .join("");
  }

  if (typeof result === "string" || typeof result === "number") {
    return String(result);
  }

  throw new Error(
    "ICU message produced a non-string value that cannot be returned by t().",
  );
}

/** Clears the process-local cache of compiled ICU message formatters. */
export function clearMessageFormatCache(): void {
  messageCache.clear();
}
