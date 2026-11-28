---
title: LineChart
category: Cartesian Charts
description: Ordered trends with categorical, numeric, or temporal X axes.
---

## Usage

`LineChart` is the standard choice for ordered trends. The public API deliberately exposes chart meaning—axis domains, formatting, references, legend behaviour and missing-value policy—while Plugmatica owns renderer styling and interaction.

Use `y` for a value-axis title, fixed or automatic bounds, tick density and formatting. Use `referenceLines` for exact targets/SLA thresholds and `referenceBands` for meaningful ranges such as an acceptable operating envelope. Bands are intentionally subtle and semantic rather than arbitrary chart decoration. Reference lines and bands share the same annotation label treatment; bands use a faint fill plus a clearer boundary so context never competes with the data series. `x.scale="time"` enables temporal domains and locale-aware labels. Plugmatica preserves small, regular source buckets as the visible ticks, so weekly/monthly dashboard series do not acquire arbitrary intermediate dates; denser or irregular datasets remain on a continuous time scale. Temporal labels use a restrained rotation when the date format needs it, and the axis title is spaced below that label band.

Use `x.timeTicks="data"` when every source timestamp must be a tick, or `"scale"` when proportional continuous-time spacing is required. `labelRotation` is an escape hatch for a product-specific layout; ordinary plugins should leave it unset. Omit `dateDisplay` to let Plugmatica choose a compact label preset from the visible span. Missing/non-finite numeric values produce gaps unless `connectMissing` is explicitly enabled. On continuous numeric/time X scales, rows with invalid X coordinates are ignored; valid X coordinates with missing Y observations remain gap points and are never reported as zero in tooltips. For temporal dimensions, use `Date`, epoch milliseconds, `YYYY-MM-DD`, or an ISO date-time with an explicit `Z`/UTC offset; ambiguous date-times without a timezone are rejected so calendar labels cannot silently shift between deployments.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "line-chart/demo/basic" title: "Axis titles and automatic trend scale" }}
{{ src: "line-chart/demo/multiple-series" title: "Multiple series and legend placement" }}
{{ src: "line-chart/demo/time-axis" title: "Time axis and compact currency formatting" }}
{{ src: "line-chart/demo/dense-time-axis" title: "Dense daily time-axis stress test" }}
{{ src: "line-chart/demo/fixed-scale" title: "Fixed min/max scale and SLA reference line" }}
{{ src: "line-chart/demo/reference-band" title: "Semantic target range and threshold" }}
{{ src: "line-chart/demo/missing-values" title: "Missing values remain visible as gaps" }}
{{ src: "line-chart/demo/connect-missing" title: "Toggle between joining and preserving observation gaps" }}
{{ src: "line-chart/demo/states" title: "Loading, empty and domain-error states" }}
{{ src: "line-chart/demo/numeric-axis" title: "Uneven numeric X intervals and invalid coordinates" }}

### API reference

<!-- AUTO_PROPS -->
