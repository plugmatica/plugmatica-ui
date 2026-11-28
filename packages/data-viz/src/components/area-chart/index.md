---
title: AreaChart
category: Cartesian Charts
description: Trends where magnitude or cumulative contribution is important.
---

## Usage

`AreaChart` uses the same strict axis, formatting, reference-line and legend contracts as `LineChart`, with filled magnitude emphasis. Enable `stacked` when multiple series represent additive parts of the same total; do not stack unrelated measures.
Stacked areas retain a zero baseline by default so their cumulative magnitude is not misleading; an explicit `y.includeZero={false}` remains available if that is a conscious domain choice. The stacking demo lets you compare additive totals with overlapping series.

Missing observations (`null`) are gaps, **not measured zeroes**. Keep `connectMissing` false for discontinuous telemetry, or enable it explicitly when interpolation is appropriate. Reference lines and formatters follow the shared chart contracts.

For overlapping non-stacked series, Plugmatica keeps fill opacity restrained and preserves stronger series boundaries, including on dark surfaces. Semantic reference bands are deliberately fainter than data fills and use a clearer boundary plus the shared annotation label treatment.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "area-chart/demo/basic" title: "Axis labels and bounded magnitude" }}
{{ src: "area-chart/demo/multiple-series" title: "Comparable area series" }}
{{ src: "area-chart/demo/layered-series" title: "Three overlapping series and boundary visibility" }}
{{ src: "area-chart/demo/stacked" title: "Stacked cumulative areas" }}
{{ src: "area-chart/demo/percentage-scale" title: "Percentage scale and warning threshold" }}
{{ src: "area-chart/demo/missing-values" title: "Missing observations and explicit gap connection" }}
{{ src: "area-chart/demo/states" title: "Loading, empty, error and ready lifecycle" }}

## Rendering and accessibility

`label` and `description` are required, translated descriptions for the chart surface. `loading`, `errorMessage`, and an all-missing series use the standard state frame; the states demo compares them with a fixed `height`. When a panel changes its own `data-theme`/`class` or token overrides, the chart renderer re-applies its resolved theme without requiring a page-level theme switch. Reduced-motion preference is honored by the shared option builder.

### API reference

<!-- AUTO_PROPS -->
