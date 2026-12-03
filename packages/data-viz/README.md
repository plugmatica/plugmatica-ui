# @plugmatica/data-viz

## Standalone integration

Use the same public components in an ordinary React application. UI Kit and its
package-level peers provide the theme, optional semantics and locale context;
Core SDK, Plugin SDK and a plugin compiler are not standalone prerequisites.
Import the UI Kit full stylesheet once. Data Viz's browser entry owns its own
style injection; the explicit CSS export below is for an SSR/global stylesheet
pipeline, not a second per-chart import.

`Stat` and `Sparkline` remain renderer-free. Full charts keep the private ECharts
engine lazy; do not import ECharts directly or expose its option model in a
consumer. Native tests cover semantic, lifecycle and formatting contracts; built checks
verify lazy-engine isolation. After publication, the workspace's registry
consumer verifies TypeScript, native interaction/SSR cases and a production
build. These checks do not certify real canvas paint or framework hydration.

Strict, theme-aware data visualisation primitives for ordinary React applications and Plugmatica plugins. Apache ECharts is an implementation-private renderer; plugin code supplies semantic data and intent rather than raw renderer configuration.

## Who should use it

Use Data Viz for operational and business charts, metrics and sparklines inside Plugmatica plugin UI. Use `@plugmatica/ui-kit` for general surfaces, controls and layout.

## Installation

```bash
pnpm add @plugmatica/data-viz@beta @plugmatica/ui-kit@beta @plugmatica/i18n@beta react@^19 react-dom@^19 react-hook-form@^7.71.1
```

## Requirements

Peer requirements:

- `@plugmatica/ui-kit ^0.1.0`
- `react ^19.0.0`
- `react-dom ^19.0.0`

Data Viz consumes the shared UI-kit semantic/theme token system and does not expose a separate theme API.

## Quick start

```tsx
import { LineChart } from "@plugmatica/data-viz";

const data = [
  { month: "Jan", customers: 820 },
  { month: "Feb", customers: 910 },
  { month: "Mar", customers: 980 },
];

export function CustomerGrowth() {
  return (
    <LineChart
      extension="customer.growth"
      label="Customer growth"
      description="Illustrative active customer count by month."
      data={data}
      x={{ field: "month", label: "Month" }}
      y={{ label: "Active customers", includeZero: false }}
      series={[{ field: "customers", label: "Customers" }]}
    />
  );
}
```

## Public entry points

- `@plugmatica/data-viz` — public chart, metric and formatting contracts.
- `@plugmatica/data-viz/styles.css` — explicit stylesheet asset for SSR/preloading or non-JavaScript stylesheet collection.

### Browser styles and SSR

The browser build injects the shared Data Viz stylesheet when the package entry
is evaluated. Ordinary host-loaded plugin components only import the component;
they should not load another copy of the CSS or recreate UI Kit's theme setup.

For an SSR/prerendered host, include the explicit CSS export in the framework's
global stylesheet pipeline so initial HTML is styled before client JavaScript
runs. For example, in the **host's bundler-managed style entry**, not each plugin:

```ts
import "@plugmatica/ui-kit/styles.css";
import "@plugmatica/data-viz/styles.css";
```

Reuse the existing UI Kit import when the host already owns it. This example
requires a CSS-aware bundler/framework; it is not a native Node CSS import.
Explicit CSS collection does not disable the package's normal browser style
bootstrap. Full charts initialise the internal renderer after mounting in the
browser; stylesheet/SSR integration is not server-side ECharts image rendering.
Keep ECharts options and engine imports private to Data Viz.

## Beta stability

This package is part of the Plugmatica public beta API. The beta contract intentionally exposes semantic visualization capabilities rather than raw ECharts options, formatter callbacks or arbitrary renderer styling. Breaking public-contract changes are versioned and release-noted.

## Documentation

Visualization guides and generated component docs: https://plugmatica.com/plugmatica/data-viz/intro

The component catalogue is the canonical human API for Data Viz. Shared contracts such as `ChartDimension`, `ChartLegend`, `DataVizValueFormat`, and the row/field helper types are intentionally supporting type detail: they remain available through the generated TypeDoc package reference and exact MCP/TypeScript lookup, but they are not a second standalone documentation catalogue.

SDK stability policy: https://plugmatica.com/plugmatica/sdk/beta-stability

## Component change contract

Every new or changed public component capability must be represented by a visible demo in the component documentation in the same change. Behaviour tests remain required, but a test is not a substitute for demo coverage. This keeps the generated documentation useful as the visual contract for UI-kit/Data Viz consumers.

## Package boundary

- UI-kit owns general UI primitives, the shared semantic extension runtime, and shared design tokens.
- Data Viz owns metric and chart primitives and participates in UI-kit's standard semantic extension lifecycle.
- Full charts and `Sparkline` expose the standard `chart` surface; `Stat` exposes the standard `metric` surface. V1 contribution regions are limited to contextual `before` and `after` points.
- ECharts is loaded lazily/selectively through an internal adapter and is not a plugin-author API.

## Semantic extension surfaces

Data Viz uses the same compiler/runtime identity model as UI-kit. Semantic components accept `extension`, `instanceKey`, and `extensionContext`; plugin-build injects compiler-private metadata and the runtime registers the corresponding standard `chart` or `metric` surface.

Use stable static `extension` overrides when siblings would otherwise resolve to the same identity. Plugmatica deliberately does not number or hash ambiguous metrics/charts because JSX position must never become public extension ABI. Use `instanceKey` only for repeated runtime instances of the same semantic target.

The V1 visualization contracts allow contextual `before`/`after` contributions only. Datasets, axes, series, metric values and raw ECharts configuration remain owner-controlled.

## Accessibility and locale

Charts require a translated `label` and `description`, enable renderer accessibility metadata, respect reduced-motion preferences and use the active Plugmatica locale for value/date formatting. Loading, no-plottable-data and error states render before the chart engine mounts.

For temporal dimensions use `Date`, finite epoch milliseconds, `YYYY-MM-DD`, or an ISO date-time with an explicit timezone. Ambiguous date-time strings without a timezone are intentionally not treated as instants.

## License

MIT; see [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Compact dashboard chart defaults (beta)

Data Viz shares UI Kit colour, font and radius semantics while keeping chart
geometry under its own CSS and component-size contracts. The default full
plot height is **224px**; the default sparkline height is **32px** (20px with `size="sm"`). Explicit public `height` props override both defaults. `connectMissing` optionally bridges missing observations without treating them as zero. A Stat can use `sparkline.placement="inline"` for a 96px-wide, 28px-high compact indicator at the logical end of the value/trend row (endpoint hidden by default); the default `below` placement remains a full-width history aligned above the footer.

These CSS tokens are available for tuning presentation without adding a
parallel JavaScript theme API:

| Token                                    | Default             | Purpose                                            |
| ---------------------------------------- | ------------------- | -------------------------------------------------- |
| `--pm-data-viz-stat-panel-min-height`    | `6rem`              | Standard metric card                               |
| `--pm-data-viz-stat-panel-min-height-sm` | `5.5rem`            | Small metric                                       |
| `--pm-data-viz-stat-panel-min-height-lg` | `7rem`              | Large metric                                       |
| `--pm-data-viz-stat-panel-padding`       | `var(--pm-space-3)` | Metric inset                                       |
| `--pm-data-viz-stat-value-size`          | `1.5rem`            | Main number (medium; small 1.25rem, large 1.75rem) |
| `--pm-data-viz-stat-label-size`          | `var(--pm-text-sm)` | Metric label                                       |
| `--pm-data-viz-meta-font-size`           | `var(--pm-text-xs)` | Supporting text                                    |
| `--pm-data-viz-axis-font-size`           | `11px`              | Plot axes                                          |
| `--pm-data-viz-legend-font-size`         | `11px`              | ECharts legends                                    |
| `--pm-data-viz-tooltip-font-size`        | `12px`              | ECharts tooltips                                   |
| `--pm-data-viz-label-font-size`          | `11px`              | ECharts annotations                                |
| `--pm-data-viz-donut-center-value-size`  | `1.5rem`            | Composition center number                          |
| `--pm-data-viz-state-padding`            | `var(--pm-space-4)` | Chart loading/empty states                         |

Additional `*-sm`, `*-lg`, icon-frame and leading-layout variants are
present in `src/styles.css`. Because ECharts draws its own labels, chart font
tokens must resolve to a `px` or `rem` value; the renderer reads and converts
them to pixels. After changing chart font variables at runtime, remount or
refresh the chart if the renderer does not immediately recalculate its option.

Smaller panels are appropriate for desktop operations, but use a larger
explicit chart `height` for complex multi-series charts and longer legends.

## Verification ownership

`pnpm verify` is the package-owned lane: typecheck, component guides/demos,
native tests, build and `verify:package` (three built native cases). It does not
require apps, SDK/backend source or plugin checkouts. `verify:package:source`
performs only the dependency-free source/engine check. The workspace source
lane also runs its regression tests. Downstream adoption and remote bundle
isolation belong to the platform and plugin owners, not this standalone UI
repository; no integrated/OSS layout scanner is run here. See [verification ownership](https://github.com/plugmatica/plugmatica-ui/blob/main/packages/data-viz/scripts/release/README.md).
