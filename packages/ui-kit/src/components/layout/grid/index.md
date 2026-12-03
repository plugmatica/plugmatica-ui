---
title: Grid
category: Layout
description: A semantic CSS Grid collection with fixed, adaptive, balanced and fluid composition layouts.
sidebar_position: 1
---

`Grid` is the standard ordered layout collection. Direct semantic children become stable owner anchors and extension contributions can be placed before or after them.

### When to use

- For responsive page/card collections whose layout should adapt to the containing surface.
- When items need stable spans, gaps, alignment, or ordered extension placement.
- Prefer `Stack` for primarily one-dimensional flow.

### Extensibility

`Grid` is the standard `grid` semantic surface. Owner items and contributed items share one ordered collection with stable keys and placement anchors. Layout metadata such as responsive span remains part of the item model rather than being inferred from arbitrary child DOM.

### Choose the layout by composition type

Use the default `layout="fixed"` when the host owns a deliberate row/column structure and can choose `cols` explicitly.

Use `layout="auto-fit"` for conventional equal-row responsive grids. `minItemWidth` sets the smallest useful column width and CSS adds or removes equal columns as the container changes. Omitting `minItemWidth` uses the governed `--pm-grid-default-min-item-width` token (currently 16rem).

```tsx
<Grid layout="auto-fit" minItemWidth={260} gap="lg">
  {/* one item fills the row; more columns appear when space permits */}
</Grid>
```

Use `layout="balanced"` for extension-driven KPI/tile collections whose item count can change at runtime. Balanced mode watches the Grid's own rendered width **and** the live number of direct items. It first calculates how many `minItemWidth` items physically fit, keeps the minimum possible number of rows, then distributes the items across those rows as evenly as possible.

```tsx
<Grid layout="balanced" minItemWidth={240} maxItemWidth={480} gap="lg">
  {/* owner and plugin-contributed metrics */}
</Grid>
```

For four items, the result naturally progresses from `1 × 4`, to `2 + 2`, and then `4 × 1`. The same rule continues for larger dynamic collections: at a three-item capacity, `7` becomes `3 + 2 + 2`, `10` becomes `3 + 3 + 2 + 2`, and `13` becomes `3 + 3 + 3 + 2 + 2`. Balanced mode therefore avoids repeatedly moving the one-item-tail problem to the next item count. Because the count comes from the rendered direct children, enabling or disabling plugin contributions is handled without caller-side column logic.

`maxItemWidth` is an optional soft ceiling for balanced columns. It is honoured when the rows have a uniform item count. When balanced mode needs mixed row sizes, full-row balance takes precedence so shorter rows expand to use the available width instead of leaving an empty slot.

Balanced mode falls back to ordinary auto-fit CSS until its container measurement is available, so server rendering and environments without `ResizeObserver` still produce a usable layout. When `minItemWidth` is omitted, both CSS and the runtime measure the same effective `--pm-grid-min-item-width` / `--pm-grid-default-min-item-width` cascade. Scoped token overrides are therefore respected; the runtime does not assume an unrelated 16rem literal.

Use `layout="fluid"` for dashboards, settings surfaces and plugin-composed regions where cards can have very different heights. Fluid mode measures each direct item and maps its natural height onto small implicit Grid tracks, so a tall card no longer forces empty space underneath shorter cards in neighbouring columns.

```tsx
<Grid layout="fluid" columns={{ sm: 1, md: 2, lg: 3, xl: 4 }} gap="lg">
  <Grid.Item>
    <CustomerDefaults />
  </Grid.Item>

  <Grid.Item>
    <SegmentRules />
  </Grid.Item>

  <Grid.Item>
    <HealthScore />
  </Grid.Item>

  <Grid.Item span={{ sm: 1, md: 2, lg: 2 }}>
    <RenewalAlerts />
  </Grid.Item>
</Grid>
```

The fluid size tiers are based on **the Grid's own rendered width**, not the browser viewport. Fluid row quantisation uses `--pm-grid-fluid-row-unit`, currently mapped to `--pm-space-1` (4px). Override that token on a parent scope or on the Grid to adjust row granularity without touching the JS geometry; the runtime measures the computed `grid-auto-rows` value. A `style` override takes precedence over the default token.

- `sm`: below 640px
- `md`: 640px and above
- `lg`: 960px and above
- `xl`: 1280px and above

That distinction matters in Plugmatica because opening a sidebar, rail, inspector or embedded panel changes the application's usable width without changing `window.innerWidth`.

### Responsive spans

`Grid.Item` can occupy different numbers of columns at each fluid size tier:

```tsx
<Grid.Item span={{ sm: 1, md: 2, lg: 2, xl: 3 }}>
  <Card />
</Grid.Item>
```

Use `span="full"` for the full active width. A span is always clamped to the current number of columns, so an item requesting two columns safely becomes one column when the fluid grid collapses to a single-column layout.

Extension contributions can use the same structured `span` value through `GridItemContribution`.

### Packing policy

Fluid grids default to `packing="ordered"`, which lets CSS auto-placement progress in DOM order. `packing="dense"` may back-fill earlier holes and can make highly variable dashboard cards more compact, but it can also make visual placement differ from keyboard/DOM order. Use dense packing only when that trade-off is appropriate for the content.

### API highlights

- **Fixed columns**: `cols` controls fixed layouts (`1`, `2`, `3`, `4`, `6`, `12`).
- **Adaptive equal rows**: `layout="auto-fit"` with `minItemWidth` responds to available width.
- **Balanced dynamic rows**: `layout="balanced"` responds to container width and live item count, keeps the minimum row count, and redistributes items evenly across those rows; `maxItemWidth` remains a soft ceiling for uniform rows.
- **Fluid composition**: `layout="fluid"` with responsive `columns` avoids tall shared rows and reacts to the Grid container itself.
- **Responsive item size**: `Grid.Item span={...}` supports per-tier column spans and `"full"`.
- **Item width**: direct items can shrink to their assigned track without `min-w-0`; their content is still responsible for wrapping. Fixed columns remain fixed, so choose an adaptive layout when a minimum usable card width matters.
- **Gaps**: `gap` uses the UI-kit spacing scale (`none`, `sm`, `md`, `lg`, `xl`).
- **Alignment**: conventional layouts default to `stretch`. Balanced extension wrappers also propagate that stretch to their rendered item so owner and contributed cards share the height of the tallest item in each row. Fluid items intentionally retain their natural height.
- **Auto rows**: `autoRows="equal"` remains available for conventional fixed/auto-fit/balanced layouts. Fluid mode manages its own row tracks.
- **Empty extension regions**: `collapseWhenEmpty` removes an empty semantic Grid from normal layout while keeping the surface registered for extension resolution/devtools.

### Examples

The previews are deterministic and local to the documentation page. They use public component APIs. The two width sliders size only an ordinary embedding `div`, so they can demonstrate the real Grid container measurement; those inline dimensions are test inputs, not Grid style overrides. Resizing a preview changes only that example; **no backend data is saved**. Use the built-in controls to check each layout response.

{{ src: "layout/grid/demo/basic" title: "Fixed Columns" description: "Change the fixed column count to learn when explicit structure is appropriate." }}
{{ src: "layout/grid/demo/responsive" title: "Adaptive and Fluid Grid" description: "Resize the example container and compare auto-fit sizing with fluid heights and spans." }}
{{ src: "layout/grid/demo/balanced" title: "Balanced Dynamic Grid" description: "Add or remove cards and resize the grid to inspect measured row distribution." }}
{{ src: "layout/grid/demo/gaps" title: "Gap Presets" description: "Select each governed spacing preset and compare both axes." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Grid layout must preserve logical DOM and keyboard order.
- Prefer `packing="ordered"` when cards contain sequential or interactive controls.
- If `packing="dense"` is used, verify that its visual back-filling does not make keyboard navigation confusing.
- Use semantic elements such as `<article>`, `<section>`, or `<aside>` within items where appropriate.

### Structured fixed rows

`tracks` accepts positive fractional weights and `"auto"` for content-sized
tracks, for example `tracks={[0.4, 1, "auto"]}` for a label, value and action.
It applies only to fixed layout. Empty or invalid arrays fall back to `cols`;
adaptive modes keep their existing sizing rules. Use `Grid.Item start={2}` to
align helper text beneath a value and `span="full"` for a full-row message.
Responsive spans remain specific to fluid layout. The source example below has an editable field and a working local Apply button; no remote change is implied.

{{ src: "layout/grid/demo/tracks" title: "Structured Fixed Tracks" description: "Edit and apply a value with weighted tracks, aligned help and a full-row result." }}
