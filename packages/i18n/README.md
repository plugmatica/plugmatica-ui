# @plugmatica/i18n

Scoped internationalisation runtime, ICU formatting and public i18n contracts for React applications and Plugmatica plugins.

## Ordinary React application setup

The package has no Core SDK or Plugin SDK dependency. A standalone application
can supply its own registry and catalogues through the existing public provider:

```tsx
import { I18nProvider, RuntimeI18nRegistry, useI18n } from "@plugmatica/i18n";
import common from "@plugmatica/i18n/catalogs/common/en-GB.json";

const registry = new RuntimeI18nRegistry({
  locale: "en-GB", defaultLocale: "en-GB", supportedLocales: ["en-GB", "de-DE"],
  embeddedCatalogs: {
    "en-GB": { common, app: { greeting: "Hello" } },
    "de-DE": { app: { greeting: "Hallo" } },
  },
});
function Greeting() { return <p>{useI18n("app").t("greeting")}</p>; }
export function App() {
  return <I18nProvider registry={registry}><Greeting /></I18nProvider>;
}
```

Use `useI18nContext().setLocale(...)` within that provider for live changes. The
embedded shape is locale -> namespace -> flat message dictionary. The default
locale supplies missing catalogue entries. UI Kit's no-provider English fallback
is separate from application-owned translations; it does not auto-install a
host locale service. The `/core` import graph is React-free, while the package-level React peers
remain required.

## Who should use it

Plugin/frontend package authors use `@plugmatica/i18n` for scoped message catalogs, locale resolution, ICU formatting and React bindings. Build tooling that must not depend on React uses the `/core` entry point.

## Installation

```bash
pnpm add @plugmatica/i18n@beta react@^19 react-dom@^19
```

## Requirements

Peer requirements:

- `react ^19.0.0`
- `react-dom ^19.0.0`

The `./core` entry point excludes React bindings from its runtime module graph,
but React and React DOM remain **required package-level peers** in this beta.
Using `./core` does not make those installation requirements optional. Build
tooling should still import `@plugmatica/i18n/core`; changing peer metadata is a
separate compatibility/consumer-verification decision.

## Quick start

Plugmatica deliberately exposes one text API: `t()`.

```tsx
import { useI18n } from "@plugmatica/i18n";

function CustomerCount() {
  const { t, format } = useI18n("customers");
  return <p>{t("title")}: {format.number(1234.5)}</p>;
}
```

Within `I18nProvider`, `useI18n` scopes unqualified keys to the specified namespace.
`$common.actions.refresh` and `$terms.customer` are shared catalogue references
when those catalogues have been registered.

`$common` and `$terms` are authoring aliases. They resolve to host-owned catalogs and are available to every plugin without a runtime-shell dependency. Cross-plugin catalog dependencies remain explicit with `namespace:key` references and must be declared by the package.

Do not compose prose from translated fragments. Use a complete ICU message when grammar, word order or grammatical case belongs to the sentence:

```json
{
  "customersFound": "{count, plural, one {# customer found} other {# customers found}}"
}
```

Languages with additional CLDR plural categories can provide them in their locale resource. For example Polish can define `one`, `few`, `many` and `other` without application code changing.

## Browser locale preference order

Use `resolveLocale(browserLocales(), supportedLocales, defaultLocale)` from
`@plugmatica/i18n/core` when selecting an initial locale. All requested
languages (and their less-specific parents) are considered **before** the
runtime default: `['es-MX', 'fr-CA']` against `['en-GB', 'fr']` resolves to `fr`.
`localeChain(locale, defaultLocale)` still includes the explicit default for
single-locale message fallback. The host owns the supported language list.

## Catalog ownership

- `common` — reusable platform UI vocabulary and UI-kit chrome.
- `terms` — reusable platform terminology with ICU/CLDR plural forms.
- `runtime-shell` — host feature copy. It is not a public plugin dependency.
- plugin namespace — domain/feature messages owned by that plugin.

The build warns when a plugin redefines reusable common vocabulary such as Save, Cancel, Active or generic loading/error states.

## Public entry points

- `@plugmatica/i18n` — public catalog, locale, formatter, registry and React contracts.
- `@plugmatica/i18n/core` — React-free contracts for build tooling.
- `@plugmatica/i18n/catalogs/*` — published host catalog assets.

## Beta stability

This package is part of the Plugmatica public beta API. Shared catalog keys are public contracts: breaking key changes are versioned and release-checked. Plugin-owned domain strings remain plugin-owned even when equivalent English wording exists elsewhere.

## Documentation

Plugin localisation guide: https://plugmatica.com/plugmatica/plugin-development/frontend/how-to/localisation

SDK overview and public package contract: https://plugmatica.com/plugmatica/sdk/intro

## License

MIT; see [LICENSE](LICENSE).
