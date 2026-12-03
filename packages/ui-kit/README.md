# @plugmatica/ui-kit

## Ordinary React applications

The standalone dependency direction is UI Kit -> semantic-contracts and i18n,
not Core SDK or Plugin SDK. Ordinary owner components do not require a plugin
compiler, runtime provider, host service or Module Federation. The existing
no-op extension runtime executes local owner actions; without an i18n provider,
UI chrome uses the embedded common `en-GB` catalogue. Plugin/host integration
remains supported through its existing contracts and separate acceptance test.

Import `@plugmatica/ui-kit/styles.css` once in the application entry for full
styles. Do not also import `components.css`; that alternative requires the
application to own its document/body base styles. Install the package-level
React, React DOM, React Hook Form and i18n peers listed below. Wrap Tooltip
consumers in `TooltipProvider`. A real i18n registry/provider is required for
non-default locale and live locale changes; see the i18n package README.

```tsx
import "@plugmatica/ui-kit/styles.css";
import { Button, Card } from "@plugmatica/ui-kit";

export function Example() {
  return <Card title="Ordinary application">
    <Button onClick={() => console.log("owner action")}>Save</Button>
  </Card>;
}
```

Develop in the UI workspace using `pnpm verify` and `pnpm storybook`.
After publication, the [registry consumer fixture](https://github.com/plugmatica/plugmatica-ui/blob/main/packages/ui-kit/scripts/release/standalone-fixture/README.md)
checks real npm installation, dependency identity, ten native cases, TypeScript
and a Vite production build. Plugin host integration is a separate downstream
responsibility.

The Plugmatica UI-kit makes every plugin feel like part of one platform. It provides the shared visual language, components, behaviour, accessibility, responsiveness, theming, extension-aware semantics and interaction rules that plugins build on.

## Who should use it

Frontend plugin code should use the UI-kit instead of rebuilding common controls, forms, tables, dialogs, loading states, permissions UI or layout primitives. Host/runtime code may additionally use the explicitly documented host entry point.

## Installation

```bash
pnpm add @plugmatica/ui-kit@beta @plugmatica/i18n@beta react@^19 react-dom@^19 react-hook-form@^7.71.1
```

## Requirements

Peer requirements:

- `react ^19.0.0`
- `react-dom ^19.0.0`
- `@plugmatica/i18n ^0.1.1` (required for the Tabs overflow navigation labels)
- `react-hook-form ^7.71.1`

`react-hook-form` is a package-level peer even when a consumer uses only
primitives such as Button or Card. Install the declared peer and reuse the
host's instance; this beta does not expose a form-free peer/dependency variant.

The package uses Tailwind v4 CSS-first integration internally; consumers do not maintain a parallel UI-kit Tailwind configuration.

## Quick start

```tsx
import { Button } from "@plugmatica/ui-kit";

export function SaveAction() {
  return <Button extensionDisabled>Save</Button>;
}
```

In real plugin pages, prefer semantic component identity/operations rather than disabling extension semantics unless the control is intentionally private.

## Authoring surface rule

Use the right-hand `Sheet` as the standard create/edit surface for persistent entities, regardless of whether the form is short or substantial. Use normal pages for collections/workspaces and reserve centered `Dialog` surfaces for confirmations or compact one-shot decisions. Prefer UI-kit layout/form primitives over plugin-local drawer/modal CSS; if the shared Sheet cannot express a real requirement, improve the UI-kit rather than forking the interaction pattern.

## Public entry points

- `@plugmatica/ui-kit` — normal plugin/application component API.
- `@plugmatica/ui-kit/semantic` — host-internal semantic integration helpers (not for ordinary plugin authoring).
- `@plugmatica/ui-kit/components.css` — component CSS asset.
- `@plugmatica/ui-kit/styles.css` — complete stylesheet entry.
- `@plugmatica/ui-kit/tokens.css` — design-token asset.
- `@plugmatica/ui-kit/tokens/tailwind-theme-bridge.css` — Tailwind token bridge.
- `@plugmatica/ui-kit/tokens/component-tokens.css` — component-token asset.
- `@plugmatica/ui-kit/host` — advanced host/runtime integration only; ordinary plugin UI should not import it.

Package-internal source paths are not supported public entry points.

## Beta stability

This package is part of the Plugmatica public beta API. Breaking public API changes are deliberate, versioned, release-noted and checked against API snapshots. Visual refinements that preserve documented semantics may continue during beta.

## Documentation

Component catalogue and guides: https://plugmatica.com/plugmatica/ui-kit/intro

SDK stability policy: https://plugmatica.com/plugmatica/sdk/beta-stability

Component documentation is authored beside components in `src/components/**/index.md` and demo metadata, then generated into the public docs site. The generated Docusaurus component pages are build artifacts rather than a second source of truth.

## Package boundary

Normal application and plugin code imports components from the package root. New host/runtime bridge APIs must live behind the explicit `/host` or `/semantic` entry points rather than expanding the plugin-author surface. A small set of older supporting root exports is retained during Beta for compatibility; those exports are audited as supporting contracts/API-design debt and are not promoted into standalone developer documentation.

The canonical theme values live in the package CSS sources and token bridge. The Tailwind v4 build explicitly loads the small compatibility configuration in `tailwind.config.js`; it is not a second token source. Both CSS exports use the same component/utility cascade and generate internal utilities only from UI Kit implementation sources. Demos, tests, documentation and consumer code do not participate in the build. Neither a consumer Tailwind installation nor consumer utility classes are required. Arbitrary generated Tailwind utilities are not a supported public styling API; use component properties, public tokens and your own application CSS for intentional customisation.

## License

MIT; see [LICENSE](LICENSE).

## Default desktop console density

The default UI Kit scale is intended for desktop administration consoles:
14px body text, 13px secondary text, 22px page titles, 32px standard
buttons/inputs, 6px control corners, 8px panel corners, 16px standard card
padding, a 46px top-bar offset and a 200px expanded sidebar. Compact and
relaxed component sizes remain distinct. Composition and component tokens define local spacing without changing the shared `--pm-space-*` primitives.

Use the existing CSS custom properties to customise a deployment:

```css
/* Optional comfortable/touch-friendly deployment override. */
:root[data-interface-density="comfortable"] {
  --pm-text-sm: 14px;
  --pm-text-md: 16px;
  --pm-btn-height-md: 40px;
  --pm-control-height-md: 40px;
  --pm-page-gap: 24px;
  --pm-page-padding: 24px;
  --pm-sidebar-width: 16rem;
  --pm-card-radius: 10px;
}
```

The `data-interface-density` attribute here is an **application-owned
selector**, not a new UI Kit prop or automatic density switch. Use the same
selector on a suitable common ancestor or root to scope the override. A
compact presentation does not waive hit-target/focus requirements: keep
adequate separation for small controls and choose larger target sizes for
touch/mobile contexts. Never globally resize indicators, calendar hit areas,
focus rings or graph ports just to fit more content.

The full style import is `@plugmatica/ui-kit/styles.css`; applications
importing only `components.css` must own their document/body base styles.
Data Viz has separate metric/plot sizing tokens in its own stylesheet.
