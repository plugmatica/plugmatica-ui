---
title: Sparkline
category: Metrics
description: Compact axisless trend visual for Stat, Card and dense operational layouts.
---

## Usage

`Sparkline` is a deliberately constrained micro-visualisation for showing direction and shape where a full chart would add too much chrome. It is implemented as lightweight native SVG rather than a miniature ECharts instance, so dashboards can render many small trends without paying the cost of many chart engines.

Use it for a short ordered series beside a `Stat`, inside a `Card`, or in a dense summary. The source order is preserved for category values; numeric and supported temporal fields receive proportional spacing. Calendar dates (`YYYY-MM-DD`) are stable across timezones; date-time strings must include an explicit `Z`/UTC offset. Missing numeric observations create visible gaps by default. Set `connectMissing` to bridge finite observations across missing readings, consistently with the full charts. Connecting a gap never substitutes zero, creates a new observation, changes proportional X spacing, or extrapolates at either end.

Use `size="sm"` for a compact 20px-high indicator with a thinner line and smaller endpoint. The default `size="md"` retains the existing 32px height and styling. Both sizes remain fluid-width; the explicit `height` prop overrides the preset within its safe bounds (16–160px for `sm`, 24–160px for `md`). Use `Stat.sparkline.placement="inline"` for an automatically bounded indicator beside a KPI value.

The API intentionally has no axes, legend, tooltip, zoom, arbitrary colours or renderer options. `tone` is semantic, `baseline` is for a meaningful target/reference, and `variant="area"` is available when magnitude as well as direction matters. Use a full `LineChart` or `AreaChart` when readers need precise values, axes or interaction.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

### Large datasets and observation gaps

By default Sparkline preserves missing numeric Y as disconnected segments and uses finite numeric/time X for proportional spacing. Its bounds are accumulated without spreading potentially unbounded arrays into function arguments, so large operational input arrays do not throw `RangeError`. The component still renders all source points; downsample before using it for very large interactive dashboards.

## Examples

{{ src: "sparkline/demo/basic" title: "Compact line trend" }}
{{ src: "sparkline/demo/area" title: "Area emphasis" }}
{{ src: "sparkline/demo/baseline" title: "Target baseline" }}
{{ src: "sparkline/demo/missing-observations" title: "Missing readings, connected gaps, real zero and irregular X spacing" }}
{{ src: "sparkline/demo/stat-composition" title: "Stat composition" }}

### API reference

<!-- AUTO_PROPS -->
