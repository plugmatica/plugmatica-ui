---
title: BarChart
category: Cartesian Charts
description: Horizontal bars for rankings, comparisons and long category labels.
---

## Usage

`BarChart` is the horizontal counterpart to `ColumnChart`. It supports grouped/stacked series, explicit value domains, semantic reference lines and the common legend/grid contracts. Prefer bars over columns for rankings or verbose category labels.

Horizontal bars preserve source order **from top to bottom** (the first data row is the first visible bar), including RTL layouts. For unstacked signed values, positive and negative bars round the outer cap on the correct side of zero. A value-axis `format` also supplies the default tooltip format when the series omits its own `format`.

Horizontal bars suppress the visual category-axis title because every category is already named by its Y-axis tick. Single-series legends are also hidden by default, avoiding a second redundant label above the plot; pass `legend={true}` when that context is genuinely useful. The configured `x.label` remains useful semantic metadata, while the plot avoids redundant headings such as “Customer”, “Dock” or “Lane”. The value-axis title remains visible. Reference-line labels stay horizontal and use the chart background as a small knockout so threshold copy remains legible over bars and grid lines.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "bar-chart/demo/basic" title: "Ranking with long category labels" }}
{{ src: "bar-chart/demo/grouped" title: "Grouped horizontal comparison" }}
{{ src: "bar-chart/demo/stacked" title: "100% stacked comparison" }}
{{ src: "bar-chart/demo/fixed-scale" title: "Duration formatting and warning threshold" }}
{{ src: "bar-chart/demo/no-grid" title: "Minimal grid presentation" }}
{{ src: "bar-chart/demo/signed" title: "Diverging signed bars and zero reference" }}

### API reference

<!-- AUTO_PROPS -->
