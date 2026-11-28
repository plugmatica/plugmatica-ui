---
title: ColumnChart
category: Cartesian Charts
description: Vertical columns for comparing discrete categories or periods.
---

## Usage

`ColumnChart` supports one or more quantitative series over a categorical/time dimension. Multiple series are grouped by default; set `mode="stacked"` only when the values are additive parts of one category total. Value axes default to including zero because column length encodes magnitude. For signed, unstacked columns, the outer rounded cap follows the sign of the value. A series inherits the axis value format for its tooltip when it does not specify a different format. Missing observations (`null`) are gaps, never an observed zero.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "column-chart/demo/basic" title: "Axis labels, ticks and zero baseline" }}
{{ src: "column-chart/demo/grouped" title: "Grouped multi-series columns" }}
{{ src: "column-chart/demo/stacked" title: "Stacked additive columns" }}
{{ src: "column-chart/demo/positive-negative" title: "Positive and negative variance" }}
{{ src: "column-chart/demo/fixed-scale-target" title: "Fixed scale and target line" }}
{{ src: "column-chart/demo/compact-values" title: "Compact large-number formatting" }}
{{ src: "column-chart/demo/missing-values" title: "Observed zero versus missing observation" }}

### API reference

<!-- AUTO_PROPS -->
