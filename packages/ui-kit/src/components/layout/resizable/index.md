---
title: Resizable Panels
category: Layout
description: Drag-to-resize layout containers for creating flexible workspaces.
sidebar_position: 1
---

Drag-to-resize layout containers for creating flexible workspaces. Built on `react-resizable-panels`.

### Design Tokens

- `--pm-resizable-handle-bg`: Background color of the resize handle.
- `--pm-resizable-handle-bg-active`: Background color of the handle when hovered or active.
- `--pm-resizable-handle-width`: Width (or height) of the handle.
- `--pm-resizable-grip-height` / `--pm-resizable-grip-width`: Visible grip dimensions (16px / 12px in the default foundation scale).
- `--pm-resizable-grip-icon-size`: Decorative SVG footprint (10px by default).
- `--pm-resizable-grip-radius`: Grip corner radius.
- `--pm-resizable-grip-border-width` / `--pm-resizable-grip-border-color`: Grip border.
- `--pm-resizable-grip-bg`: Grip surface fill.
- `--pm-resizable-focus-ring-width` / `--pm-resizable-focus-ring-offset`: Keyboard focus-ring geometry (both 1px by default for backwards visual compatibility).
- `--pm-resizable-focus-ring-color`: Semantic focus-ring colour.
- `--pm-resizable-focus-ring-offset-color`: Ring gap colour. Defaults to neutral white to match the previous Tailwind `ring-offset-1`; override it to the surrounding surface when embedding on dark canvas.

These aliases live in the shared UI Kit component-token sheet. Override them in a scoped
workspace container rather than changing the global primitive values. The separator width
controls the resize affordance independently of the visible grip dimensions.
The grip uses `flex-shrink: 0`, so its width token remains authoritative even if
larger than the separator. When using the component-only stylesheet this prevents
the visible default grip from unexpectedly compressing to the embedded SVG size.

```css
.my-workspace {
  --pm-resizable-grip-bg: hsl(var(--pm-muted));
  --pm-resizable-grip-border-color: hsl(var(--pm-border));
  --pm-resizable-grip-radius: var(--pm-radius-md);
  --pm-resizable-focus-ring-offset-color: hsl(var(--pm-background));
}
```

### When to use

- For editor, inspector, or workspace layouts where users need to resize adjacent regions.
- When panel sizes should remain constrained by minimum or maximum values.
- For horizontal or vertical split views that need an accessible resize handle.

### Usage

Provide a bounded height for a vertical group and place a separator between adjacent panels.
Give each separator an accessible name describing the two regions, for example
`<ResizableHandle withHandle aria-label="Resize editor and preview" />`. The visible
grip is decorative, while the underlying separator retains keyboard semantics.

### API Highlights

- **Groups & Panels**: Use `ResizablePanelGroup` to contain `ResizablePanel` components.
- **Handles**: Place `ResizableHandle` between panels.
- **Orientation**: Control layout direction with the `direction` prop on `ResizablePanelGroup`.
- **State**: Initial sizes and constraints are passed to the underlying `react-resizable-panels` primitives. Persist layout explicitly in application state when a workspace needs to restore user sizing.

### Size units

The v4 resize library interprets **numbers as pixels**. Use explicit strings such as `defaultSize="30%"`, `minSize="20%"` and `maxSize="40%"` for proportions. Each nested group owns its own axis and percentage reference. Give vertical groups a bounded height with `Stack height={240}` (CSS pixels) or a CSS length. Set `shrink` on nested flexible layouts so the panels can shrink within the bounded workspace. The panel group, panel and separator own their layout independently of utility generation.

### Examples

{{ src: "layout/resizable/demo/basic" title: "Basic Horizontal Split" description: "Minimal 50/50 horizontal split with labelled keyboard-operable handle and panel minimums." }}
{{ src: "layout/resizable/demo/vertical" title: "Vertical Split" description: "Bounded-height vertical split with Up/Down keyboard resizing." }}
{{ src: "layout/resizable/demo/nested" title: "Inspector and editor with two resize axes" description: "Nested horizontal and vertical axes with independent percentage constraints and labelled separators." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Focus the separator with Tab, then use Left/Right for a horizontal group or Up/Down for a vertical group.
- Name each handle with an `aria-label` that identifies the neighbouring panels; a generic fallback is supplied if omitted.
- The visible grip is decorative and does not create an extra keyboard stop.
- Adheres to WAI-ARIA patterns for splitters.
