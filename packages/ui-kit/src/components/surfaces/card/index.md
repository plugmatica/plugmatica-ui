---
title: Card
category: Surfaces
description: A flexible container for grouping related content and actions.
sidebar_position: 1
---

Cards provide a structured way to present information, often including a header, body, and footer.

### When to use

- To group related pieces of information.
- To highlight specific content blocks on a page.
- To create dashboard-like layouts using nested components.
- To frame plugin-provided widgets with predictable platform chrome.

### API model

Card is prop-based first. Use `title`, `description`, `actions`, and `footer` for the standard structure. Use `density` for compact plugin panels or roomier feature panels, and `dividers` when header/footer regions need stronger separation. When embedded content needs to own its spacing (tables, charts, popover panels), set `contentInset="none"` and compose `Grid`, `Stack` or another content component inside Card without changing the card chrome. `contentClassName` remains an advanced consumer escape hatch, not a requirement for ordinary examples. Empty extension regions reserve no horizontal gutter; each Card owns only its own row dividers, including when nested inside another Card.

### Theming contract

Each visual variant resolves through card-specific tokens rather than resetting the base Card contract. Override `--pm-card-bg`, `--pm-card-fg`, `--pm-card-border`, `--pm-card-shadow`, and `--pm-card-radius` for the default card, or the corresponding `--pm-card-outline-*`, `--pm-card-subtle-*`, `--pm-card-ghost-*`, `--pm-card-elevated-*`, and `--pm-card-panel-*` tokens when a theme needs variant-specific treatment.

### Spacing and divider tokens

`--pm-card-padding-x`, `--pm-card-padding-y`, and `--pm-card-section-gap` inherit from the canonical foundation token layer, so a parent can scope the **default-density** Card without an internal root declaration hiding it:

```tsx
<div style={{ "--pm-card-padding-x": "1.25rem" } as React.CSSProperties}>
  <Card title="Scoped card">Content</Card>
</div>
```

Compact and relaxed density intentionally map to their own roles (`--pm-card-padding-x-compact` / `--pm-card-padding-x-relaxed`, with corresponding Y and section-gap tokens). Use those density-specific roles when customizing one preset. `--pm-card-divider-width` and `--pm-card-divider-color` control both legacy section and semantic spatial-row dividers. Default Card density and shape remain controlled by their own tokens.

### Extensibility and empty regions

The semantic `Card` exposes a stable 3×3 spatial contract (`top.left` through `bottom.right`), but empty extension regions are **not** mounted as placeholder DOM. Only owner content or an actual extension contribution creates a rendered zone. Rendered zones are grouped into semantic top, middle, and bottom rows so row-level chrome stays coherent: header/footer dividers span the complete card width even when a neighboring spatial region is empty. This keeps cards compact without allowing sparse extension layouts to fragment borders or spacing. Plugin Devtools visualizes declared-but-empty regions from the contract using inspection-only geometry.

### Examples

{{ src: "surfaces/card/demo/basic" title: "Basic card" description: "Minimum semantic Card with title, description and content." }}
{{ src: "surfaces/card/demo/variants" title: "Variants and density" description: "Compare the six visual variants and compact/default/relaxed spacing at once." }}
{{ src: "surfaces/card/demo/dividers" title: "Divider contracts" description: "Compare none/header/footer/both, including sparse action-only headers." }}
{{ src: "surfaces/card/demo/panel" title: "Nested panel cards" description: "Compose compact flat panel cards inside a relaxed parent without losing content ownership." }}
{{ src: "surfaces/card/demo/content-layout" title: "Full-bleed content and refresh" description: "Body-specific inset override with a working local refresh action and visible counts." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Use semantic headings within the card title if it aids navigation.
- Ensure appropriate contrast for content within different card variants.

`Card` and `Panel` share a private nine-zone resolution/row renderer, while their independent public surfaces, DOM class names and empty-state behavior remain unchanged.
