import * as React from "react";
import { I18nRegistryContext, RuntimeI18nRegistry } from "@plugmatica/i18n";
import commonEnGb from "@plugmatica/i18n/catalogs/common/en-GB.json" with { type: "json" };

// Standalone previews and consumers have the same labels without requiring a host.
const standalone = new RuntimeI18nRegistry({
  locale: "en-GB",
  defaultLocale: "en-GB",
  supportedLocales: ["en-GB"],
  embeddedCatalogs: { "en-GB": { common: commonEnGb } },
});

/** UI chrome follows the host locale, with a synchronous standalone fallback. */
export function useUiI18n() {
  const host = React.useContext(I18nRegistryContext);
  const registry = host ?? standalone;
  const api = React.useMemo(
    () => registry.createScopedApi("common"),
    [registry],
  );
  React.useSyncExternalStore(
    api.subscribe,
    () => api.revision,
    () => api.revision,
  );
  return api;
}
