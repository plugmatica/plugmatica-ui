# Plugmatica UI

A set of MIT-licensed, theme-aware React libraries for building application
interfaces, operational dashboards and graph-based tools. Use them in an
ordinary React application or in a Plugmatica plugin. No Plugmatica server,
SDK checkout or plugin compiler is needed for standalone UI development.

## Packages

| Package                                                                   | Purpose                                                                           |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [`@plugmatica/semantic-contracts`](packages/semantic-contracts/README.md) | Framework-independent extension identities and shared semantic contracts.         |
| [`@plugmatica/i18n`](packages/i18n/README.md)                             | ICU messages, locale resolution, catalogues and React bindings.                   |
| [`@plugmatica/ui-kit`](packages/ui-kit/README.md)                         | Accessible controls, forms, tables, overlays, layouts and theme tokens.           |
| [`@plugmatica/data-viz`](packages/data-viz/README.md)                     | Metrics, sparklines and semantic charts with a lazy internal ECharts renderer.    |
| [`@plugmatica/graph`](packages/graph/README.md)                           | Reusable graph canvas, node and edge components with React Flow as a shared peer. |

All five packages target the coordinated `0.1.2` release on the npm `beta`
channel. Package versions are independent of the Plugmatica platform version.
See npm for published availability; a target version is not evidence of
publication. For a reproducible application, pin the selected exact versions
and commit its dependency lockfile. UI Kit retains its i18n `^0.1.1` peer range.
See [the changelog](CHANGELOG.md#012--beta) for the standalone styling and
component migration notes, including the restored column Stack default.

## Quick start

In a React 19 application, install the libraries and their shared peers:

```bash
pnpm add @plugmatica/ui-kit@beta @plugmatica/i18n@beta @plugmatica/data-viz@beta react@^19 react-dom@^19 react-hook-form@^7.71.1
```

```tsx
import { Button, Card, TooltipProvider } from "@plugmatica/ui-kit";
import { Stat } from "@plugmatica/data-viz";
import "@plugmatica/ui-kit/styles.css";

export function Overview() {
  return (
    <TooltipProvider>
      <Card title="Overview">
        <Stat label="Records" value={42} />
        <Button onClick={() => console.log("Refresh")}>Refresh</Button>
      </Card>
    </TooltipProvider>
  );
}
```

Import the full UI stylesheet once. Applications that provide their own base
styles can use `@plugmatica/ui-kit/components.css` instead; do not import both.
Data Viz injects its own browser stylesheet and provides an explicit CSS export
for CSS-aware SSR/preloading. Graph additionally needs `@xyflow/react` and its
base CSS. See the package guides for theme, provider and SSR requirements.

UI Kit supplies English UI labels without an i18n provider. For application-owned
translations, additional locales and live locale changes, mount `I18nProvider`
with a `RuntimeI18nRegistry`. The `/host` and `/semantic` UI Kit entry points
are intended for host integration, not normal application or plugin authoring.

## Develop from source

Use Node.js 22.13+ in the Node 22 line or Node.js 24+ and pnpm 10.33.0 (the
repository's `packageManager` pin). CI uses the pinned Node 22 toolchain in
`.github/workflows/verify.yml`. From a clean checkout of this repository:

```bash
corepack enable
corepack prepare pnpm@10.33.0 --activate
pnpm install --frozen-lockfile
pnpm build
```

If Corepack is not installed, install the pinned pnpm version using a supported
pnpm installation method. All five libraries are developed in this workspace;
no neighbouring repository, local package archive, Rust compiler or running
platform is needed. The semantic package verifies its committed contract inputs
and generates its TypeScript projection during the build.

Use the commands appropriate to the change, rather than running the entire
release process on every edit:

| Command (workspace root)        | Purpose                                                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `pnpm storybook`                | Interactive component development.                                                                               |
| `pnpm test` / `pnpm typecheck`  | Native package tests / TypeScript checks. Build dependencies first in a fresh checkout.                          |
| `pnpm build`                    | Build all five packages in dependency order.                                                                     |
| `pnpm verify:source`            | Source metadata, tooling regressions, protocol generation/check and component documentation.                     |
| `pnpm verify`                   | Full installed package verification, including the source lane and build.                                        |
| `pnpm storybook:verify`         | Workshop identity, static build and installed workshop checks.                                                   |
| `pnpm security:check`           | Production dependency advisory and licence policy checks.                                                        |
| `pnpm verify:css-isolation`     | Installed compiler probes for owner-only utility discovery and both public CSS contracts (included in `verify`). |
| `pnpm verify:geometry`          | Local Chromium geometry acceptance after building the packages. Required on the release revision.                |
| `pnpm release:check`            | Full package/workshop, committed protocol integrity, security and packed consumer verification (no publication). |
| `pnpm acceptance:ui:packed`     | Isolated installation, tests and full catalogue builds from all five npm archives.                               |
| `pnpm acceptance:ui:catalogue`  | Packed acceptance plus local Chromium mounts of every canonical demo in both CSS modes and themes.               |
| `pnpm acceptance:ui:standalone` | Post-publication installation and verification of exact npm versions.                                            |

For an uninstalled checkout, `node --run verify:source` runs the source lane
using Node and npm (including dry-run and synthetic offline tarball tests).
It is not proof of an installed build. Before opening a pull request, run
`pnpm verify`, `pnpm storybook:verify` and `pnpm security:check` after the
frozen install. CI also scans reachable Git history for secrets. All of these
commands work from an independent UI checkout.

`pnpm verify` checks metadata, source contracts, dependency identity, builds,
typechecks, native tests, design-system contracts, public API compatibility,
component documentation, publication file lists and
Data Viz's engine boundary. Publication inventories use npm's dry-run inspection
without producing local package archives. The root pnpm package is marked
`private` and is not an npm release package. Dependency changes require an intentional, reviewed
lockfile update; a normal install uses the committed frozen lock.

### Design system and API compatibility

`pnpm verify:design` checks library styling against the committed design-literal
baseline, validates token dependencies and CSS entrypoints, and checks the
source-level contrast contract in both palettes. The external registry consumer
fixture stylesheet represents host layout and is not a library design default.
These checks do not establish browser rendering or accessibility conformance.
See [design-system checks](scripts/design-system/README.md).

`pnpm verify:public-api` checks public TypeScript signatures for all five
packages, including their supported secondary entrypoints. Changes require
explicit review; do not regenerate the baseline to make a check pass.
See [API compatibility](scripts/public-api/README.md).

The source lane tests the dependency identity helpers. `pnpm verify:identity`
checks the actual installed React, React DOM and React Hook Form identities,
including the workshop root and every package. It does not replace the
registry consumer's wider installed checks.

### Storybook

```bash
pnpm storybook
# http://127.0.0.1:6006
```

The visual catalogue is generated from the same component guides and original
TSX demos used by our public documentation. It includes theme switching,
interactive authored examples, read-only TypeScript API references and complete
syntax-highlighted source with copy support. It does not require separate
Storybook prop definitions or playground stories. The onboarding checklist and
guide menu are disabled; the viewport and theme tools remain available.

Edit a component or demo for hot reload. Add the demo to its co-located
`index.md` guide (Graph uses its named source demo exports). Regenerate the
catalogue with `pnpm storybook:catalogue` when changing metadata; restart the
workshop if the index needs refreshing. Generated wrappers and CSS must not be
edited or committed. Run `pnpm storybook:verify` to check the native workshop
integration, typecheck and static build. The workshop compiles the real
component-only public entrypoint by default, without Tailwind preflight or
extra utility sources. The preview owns only its application shell typography
and background; examples must not override component presentation. To compare
the full stylesheet (including preflight), run:

```bash
UI_STORYBOOK_CSS=styles pnpm storybook
```

Use the same environment variable with `pnpm storybook:verify` to check that
mode. Restart Storybook when switching modes. Its package aliases remain live
source for HMR; the independent packed consumer checks the actual archives.
Both published stylesheets generate utilities only from owner implementation
files. Consumer applications may use their own styling system, but must not
rely on accidental Tailwind classes from our demos or documentation.

### Public package verification

Before publication, run `pnpm release:check`, `pnpm verify:geometry` and
`pnpm acceptance:ui:catalogue` locally on the exact release revision. The two
browser checks remain separate from hosted CI until its browser environment
is qualified. `pnpm release:check` runs the
complete package and workshop gates, committed protocol integrity and
projection checks, production security checks, and `pnpm acceptance:ui:packed`. The last step uses npm to pack the
already built five packages, verifies the publication inventory and archive
integrity, and installs only those exact UI archives in an unrelated temporary
React app. In packed mode the consumer additionally copies only the canonical
example files and their designated host fixture, checks their public types and
builds the catalogue in two independent stylesheet modes. The local catalogue
browser command mounts each demo in both modes and light/dark themes, records
real render errors and waits for chart canvases. It is a mounted smoke check,
not exhaustive interaction or visual acceptance. No SDK checkout, SDK repository
access or SDK npm package is needed.
Maintainers separately review the canonical source and reproduce the artifacts
when establishing or changing the protocol pin; local checksums alone do not
prove SDK origin. The consumer and default package archives are temporary and are
removed after verification, including on failure. The release workflow retains
only explicitly requested release outputs. No archive is written to the source
tree.

After publication, `pnpm acceptance:ui:standalone` installs exact versions from
the public registry with no local archive or source fallback. Both consumer
modes check physical shared dependency identities, public imports, CSS and
catalogue exports, ten native interaction/SSR cases, TypeScript, a Vite build,
and the actual production dependency advisory and licence closure. Registry
acceptance additionally verifies npm signatures/available provenance attestations.
The controlled GitHub workflow publishes the tested archives in dependency
order, then compares registry metadata and installed integrity to the candidate
in one separate acceptance job. Only acceptance waits for registry propagation.
See [RELEASING.md](RELEASING.md) for local candidate handoff, the release contract and verification
requirements. Neither acceptance mode is a normal build prerequisite.

The test suites do not certify physical pointer behaviour, pixel rendering,
screen-reader behaviour or every browser/SSR hydration path. Native tests and
visual review complement one another.

## Documentation and contributing

- Public documentation: https://plugmatica.com/plugmatica/
- [Contributing](CONTRIBUTING.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Security reporting](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Licence](LICENSE)

Each package README describes its public API and shared dependencies. Component
usage guides and examples are co-located with the code; generated documentation
is not a second authored source of truth.

The libraries are MIT licensed. Third-party dependencies retain their own
licences and attribution; see the Data Viz and Graph package notices.
