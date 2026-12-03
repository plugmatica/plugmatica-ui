---
title: DonutChart
category: Composition
description: Part-to-whole composition rendered as a stable donut.
---

## Usage

`DonutChart` shares the composition contract with `PieChart` but provides a lighter visual footprint. Hover never changes slice geometry; Plugmatica uses stable focus/fade interaction instead. The default visible legend owns category naming, so direct slice labels stay off unless requested. Use `legend={{ position: "right", values: "value" }}` for operational composition cards that need a compact label-and-count summary beside the donut; side value legends use a responsive platform-owned DOM layout so counts stay aligned and readable rather than depending on renderer text packing. `values: "percent"` uses the same layout with normalized shares. Use `center` for a compact total or other summary in the donut hole. When slices represent semantic states, supply a `toneField` containing Plugmatica tones such as `success`, `warning`, `danger`, or `neutral` so the chart and its external legend stay semantically colour-aligned. If the legend is hidden, category-and-percent labels become the default so every slice remains understandable. Repeated category names are combined into one slice and one legend item; missing, zero, negative and non-finite values are omitted rather than displayed as phantom slices. The centre summary is readable to assistive technology; make its label meaningful and keep the summary in sync with your data.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "donut-chart/demo/basic" title: "Basic donut composition" }}
{{ src: "donut-chart/demo/percent-labels" title: "Percentage labels" }}
{{ src: "donut-chart/demo/currency" title: "Compact currency values" }}
{{ src: "donut-chart/demo/no-legend" title: "Direct labels without a legend" }}
{{ src: "donut-chart/demo/center-summary" title: "Centre summary and counted legend" }}
{{ src: "donut-chart/demo/duplicate-categories" title: "Repeated categories, zero counts and a live summary" }}

### API reference

<!-- AUTO_PROPS -->

A non-interactive external side legend with values uses the chart’s own available width (including outside semantic extension hosts). At very narrow widths it stacks below the chart to preserve the plotting area; the requested side placement is retained when space permits.
