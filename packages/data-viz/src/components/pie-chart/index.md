---
title: PieChart
category: Composition
description: Part-to-whole composition for a small number of categories.
---

## Usage

`PieChart` is for a single part-to-whole snapshot with a small number of categories. `labels` controls whether slices show category, value, percentage, both category and percentage, or no direct label. When a legend is visible, direct slice labels are hidden by default to avoid naming every category twice; set `labels` explicitly when values or percentages need to stay on the chart. When `legend={false}`, Plugmatica defaults to direct category-and-percent labels so the composition remains self-explanatory. Legends are explanatory/non-interactive by default and can be positioned on any side. Set `interactive: true` only when pointer toggling is an intentional product behaviour and an equivalent accessible way to understand the hidden series remains available.

Repeated category values are combined into one slice and one legend entry; zero, negative, missing or non-finite observations do not appear as phantom slices. When no positive category value remains, the accessible empty state is shown. Use `loading`, `emptyMessage` and `errorMessage` to describe real lifecycle states, not decorative slices.

Prefer `BarChart` when exact ranking matters or the category count is large.

When categories represent semantic states, use `toneField` to bind Plugmatica semantic tones to slices and their legend swatches instead of supplying arbitrary colours.

## Extensibility

This component is a standard Plugmatica `chart` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; datasets, axes, series, and renderer options remain owner-controlled. Use a static `extension` only when an explicit stable identity override is required, `instanceKey` for repeated runtime instances of the same semantic chart, and `extensionContext` for runtime context that must not affect identity.

## Examples

{{ src: "pie-chart/demo/basic" title: "Basic composition" }}
{{ src: "pie-chart/demo/percent-labels" title: "Category and percentage labels" }}
{{ src: "pie-chart/demo/value-labels" title: "Formatted value labels" }}
{{ src: "pie-chart/demo/legend-placement" title: "Side legend with percent summaries" }}

{{ src: "pie-chart/demo/semantic-tones" title: "Semantic slice tones" }}
{{ src: "pie-chart/demo/states" title: "Loading, zero-only empty and error states" }}

### API reference

<!-- AUTO_PROPS -->

A non-interactive external side legend with values uses the chart’s own available width (including outside semantic extension hosts). At very narrow widths it stacks below the chart to preserve the plotting area; the requested side placement is retained when space permits.
