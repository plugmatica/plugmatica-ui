import type { ReactNode } from "react";
import { I18nProvider, RuntimeI18nRegistry } from "@plugmatica/i18n";
import commonEnGb from "@plugmatica/i18n/catalogs/common/en-GB.json" with { type: "json" };
import { TooltipProvider } from "@plugmatica/ui-kit";

// Same public provider boundary as an ordinary UI/Graph host. No SDK, runtime
// services, or per-component provider shims. Forms own their own form state.
const registry = new RuntimeI18nRegistry({
  locale: "en-GB",
  defaultLocale: "en-GB",
  supportedLocales: ["en-GB"],
  embeddedCatalogs: { "en-GB": { common: commonEnGb } },
});

export function WorkshopProviders({ children }: { children: ReactNode }) {
  return (
    <I18nProvider registry={registry}>
      <TooltipProvider>{children}</TooltipProvider>
    </I18nProvider>
  );
}
