---
title: Stat
category: Metrics
description: Production KPI primitive for dashboards, operational summaries and overview surfaces.
---

## Usage

`Stat` is the standard Plugmatica metric primitive. It keeps KPI hierarchy, semantic state, comparison treatment and value formatting consistent across plugins without requiring each plugin to invent its own dashboard card.

For dashboard KPI cards prefer `variant="panel"` directly rather than wrapping a plain Stat in a separate Card. `iconLayout="leading"` promotes the icon into the scan path. The Stat `size` controls the complete treatment together — value scale, panel density, leading icon frame, glyph size and the gap to the metric body — so consumers should not add icon sizing or padding CSS. Leading panels use a tighter, content-driven minimum height than generic rich Stats; optional trends sit beneath the primary value as lightweight context rather than becoming a competing chip.

Use `variant="plain"` when the metric already sits inside a `Card` or another surface. `plain` is intentionally borderless and unpadded so it composes cleanly inside shared UI-kit surfaces. Use `panel` for a standalone KPI tile and `soft` when semantic emphasis is useful. `tone` describes business meaning; it is not an arbitrary colour picker.

A trend direction is deliberately separate from its semantic tone. For example, lower dwell time can use `direction="down"` with `tone="success"`, while an increase in claims can use `direction="up"` with `tone="danger"`.

## Primary value compaction

`Stat` protects the primary KPI value from becoming a multi-line number. `valueDisplay="auto"` is the default: eligible numeric, integer and currency values stay exact below `100,000` and switch to locale-aware compact notation at `100,000` and above. Automatic compaction uses up to four significant digits, preserving useful KPI precision without padding trailing zeroes. For example, `£4,608,000` becomes `£4.608M`, `£46,080,000` becomes `£46.08M`, and `£4,600,000` stays clean as `£4.6M` rather than `£4.600M`. Single-letter Latin magnitude suffixes are normalized to uppercase (`K`, `M`, `B`, `T`) while longer locale-specific compact labels remain untouched. Percentages and durations are not automatically compacted.

Use `valueDisplay="full"` when exact visible precision matters, or `valueDisplay="compact"` when even smaller values should use the same four-significant-digit compact policy. While `valueDisplay` is `auto`, an explicit `format.notation` remains authoritative, so existing callers can deliberately request `standard` or `compact` formatting and retain that explicit formatter behaviour. When Stat applies its own compaction it keeps the fully formatted value in the value title and accessible label. If an explicitly full or textual value still cannot fit the available width, the primary value is kept on one line and ellipsized rather than broken between digits.

The short top accent is opt-in through `accent`. Use it to call attention to an important KPI or exception; it is not a default decoration for every tile. Use `loading` while the value is unresolved to preserve the metric footprint and provide a consistent skeleton state.

## Extensibility

This component is a standard Plugmatica `metric` semantic surface. The compiler derives a stable public identity from its semantic scope and the runtime registers that same surface for contributions, diagnostics, and devtools. V1 exposes contextual `before` and `after` points only; the metric value and presentation contract remain owner-controlled. Use a static `extension` when sibling metrics need distinct stable identities, `instanceKey` for repeated runtime instances of the same semantic metric, and `extensionContext` for runtime context that must not affect identity.


### Progress accuracy at the boundaries

Stat keeps the exact clamped numeric value in `aria-valuenow`. Near 0% and 100%, the visible progress label uses fractional precision or a bound (`<0.1%` / `>99.9%`) instead of misleadingly rounding started work to zero or incomplete work to 100%. Loading always reports `aria-busy="true"` even if a forwarded DOM attribute requests otherwise.

## Examples

{{ src: "stat/demo/basic" title: "Rich KPI" }}
{{ src: "stat/demo/icon-layouts" title: "Icon layouts and alignment" }}
{{ src: "stat/demo/leading-kpis" title: "Leading KPI summary cards" }}
{{ src: "stat/demo/operational" title: "Operational KPI grid" }}
{{ src: "stat/demo/formatting" title: "Currency, percentage and duration formatting" }}
{{ src: "stat/demo/trends" title: "Trend direction and semantic meaning" }}
{{ src: "stat/demo/tones" title: "Neutral and semantic metric tones" }}
{{ src: "stat/demo/variants" title: "Variants and sizes" }}
{{ src: "stat/demo/progress-precision" title: "Bounded progress precision and accessible numeric state" }}
{{ src: "stat/demo/resilience" title: "Dense, long-content and loading states" }}
{{ src: "stat/demo/dashboard" title: "Composed Data Viz dashboard" }}

### Guidance

- Keep labels short and stable; the value is the primary visual anchor. Leave `valueDisplay="auto"` for normal KPIs so large numeric/currency values compact to at most four significant digits before they can wrap; use `full` or `compact` only when the metric requires an explicit presentation policy.
- Prefer `status` for current state and `trend` for change over time. Do not use either only for decoration.
- Prefer `supportingText` for the metric definition and `meta` for context such as a target, period or sample window.
- Use `progress` only for genuinely bounded measures such as SLA attainment, utilisation or capacity; invalid bounds are normalized consistently for visuals and accessibility. Provide a translated `progress.label` when the progress measure needs a name; Data Viz does not invent an English fallback.
- Use `accent` selectively for emphasis. Most dashboard tiles should not need it.
- Use icons sparingly. They should improve scanning, not turn every KPI into a different visual language. The default `iconLayout="inline"` keeps the icon beside the label and preserves the normal KPI flow, with the value starting on the next line. For prototype-style summary strips, opt into `iconLayout="leading"` to promote the icon into a larger semantic scan anchor beside the complete metric body. Leading icon geometry and panel spacing are owned by Stat and follow `size`; do not size the SVG, pad its wrapper, or force a card height in plugin CSS. In leading mode, use `iconAlign="top"` (the default) to align with the start of the content or `iconAlign="center"` to vertically centre it beside the full metric body. When a leading KPI has a trend, Stat renders that comparison underneath the value as compact context.
- Do not map up/down direction directly to success/danger. The business meaning determines the tone.
- Use `plain` inside shared UI-kit surfaces rather than nesting a second bordered card.
- Prefer `size="sm"` for dense operational grids, the default size for normal dashboards, and `size="lg"` only for hero metrics.
- Use `loading` instead of plugin-specific skeleton markup so metric loading behaves consistently across plugins.

### API reference

<!-- AUTO_PROPS -->
