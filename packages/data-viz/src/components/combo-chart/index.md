---
title: ComboChart
category: Cartesian Charts
description: Line and column series, optionally with independent primary and secondary value axes.
---

## Usage

`ComboChart` combines line and column series on one X dimension. Use the primary axis for comparable units; assign a series `axis="secondary"` and configure `secondaryY` when a second unit is genuinely required. Columns can be grouped or stacked through `columnMode`. Each value axis containing a column series includes zero by default, including the secondary axis; a line-only axis retains the usual nonzero automatic scale. Set `includeZero={false}` on the corresponding axis only when intentionally departing from the column-length magnitude convention. Series tooltip values inherit their respective axis format unless the series specifies a format. Reference lines and semantic reference bands can target either axis. Their labels use the same platform annotation treatment so target/warning context remains consistent with LineChart and AreaChart.

Temporal X axes are platform-managed. Small regular buckets preserve the timestamps supplied by the plugin and use compact, rotated labels rather than ECharts-generated intermediate dates. Denser or irregular series remain continuous. Axis-title spacing expands with rotated labels so titles such as `Week` never occupy the same band as the ticks. `x.timeTicks` and `x.labelRotation` are available as explicit escape hatches, but normal plugins should rely on the adaptive defaults. Temporal values follow the same strict contract as `LineChart`: calendar dates stay calendar dates and date-time instants must include an explicit timezone/offset.

Dual axes are intentionally explicit because they can mislead when scales are unrelated. Prefer a single axis whenever the measures share a meaningful unit.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "combo-chart/demo/basic" title: "Columns and line on one axis" }}
{{ src: "combo-chart/demo/dual-axis" title: "Primary volume and secondary service axis" }}
{{ src: "combo-chart/demo/stacked-columns" title: "Stacked columns with secondary trend" }}
{{ src: "combo-chart/demo/reference-lines" title: "Reference lines on both value axes" }}
{{ src: "combo-chart/demo/time-axis" title: "Temporal X axis with independent units" }}
{{ src: "combo-chart/demo/column-zero-baseline" title: "Column zero baseline and intentional override" }}

### API reference

<!-- AUTO_PROPS -->
