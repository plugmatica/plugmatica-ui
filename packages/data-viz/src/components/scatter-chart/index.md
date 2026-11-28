---
title: ScatterChart
category: Cartesian Charts
description: Numeric relationships, distributions and correlations.
---

## Usage

`ScatterChart` requires a numeric X dimension: the public type restricts `x.field` to numeric source fields and requires `x.scale="number"`. Both numeric axes can declare labels, explicit min/max bounds and semantic formats. Multiple Y series can share the same X variable when the units are comparable.
Point size, shape, focus scaling and dark/light grid contrast are platform-owned so plugins get consistent dense-distribution behaviour without renderer-specific styling.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.


### Missing values

Numeric X or Y readings that are null, non-finite or absent cannot form a scatter point and are omitted from ECharts data. A finite zero is a valid observation, not a gap. The incomplete-observations demo toggles whether these rows are present in source data while keeping the four drawable points unchanged.

## Examples

{{ src: "scatter-chart/demo/basic" title: "Numeric X and Y axes" }}
{{ src: "scatter-chart/demo/fixed-bounds" title: "Explicit bounds on both axes" }}
{{ src: "scatter-chart/demo/formatted-axes" title: "Duration and currency axis formats" }}
{{ src: "scatter-chart/demo/multiple-series" title: "Multiple comparable scatter series" }}
{{ src: "scatter-chart/demo/incomplete-observations" title: "Incomplete numeric observations versus real zero" }}
{{ src: "scatter-chart/demo/dense-distribution" title: "Dense distribution and interaction stress test" }}

### API reference

<!-- AUTO_PROPS -->
