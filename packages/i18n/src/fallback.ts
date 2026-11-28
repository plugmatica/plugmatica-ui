import { createScopedFormatApi } from "./scoped-format";
import type { ScopedI18nApi } from "./types";

/**
 * Creates a synchronous scoped i18n API that falls back to translation keys.
 * @param namespace Namespace represented by the fallback API.
 * @param locale Locale used by the fallback formatting helpers.
 * @returns A ready-to-use scoped i18n API that requires no runtime registry.
 */
export function createFallbackScopedI18n(
  namespace: string,
  locale = "en-GB",
): ScopedI18nApi {
  const noopSubscribe = () => () => undefined;
  const format = createScopedFormatApi(() => locale);

  return {
    locale,
    defaultLocale: locale,
    namespace,
    revision: 0,
    t: (key) => key,
    format,
    formatDate: (value, options) => format.date(value, options),
    formatNumber: (value, options) => format.number(value, options),
    formatCurrency: (value, currency, options) =>
      format.currency(value, currency, options),
    currencyName: (currency) => currency,
    ensureReady: async () => undefined,
    isReady: () => true,
    subscribe: noopSubscribe,
  };
}
