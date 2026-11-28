---
title: Separator
category: Layout
description: Separates sections visually or semantically, with horizontal and vertical layouts.
sidebar_position: 1
---

Separator is used to visually divide content into distinct sections or groups.

### When to use

- Between related sections in a card or panel.
- To distinguish groups of actions in a toolbar.
- To expose a meaningful section boundary to assistive technology, keep the semantic default (`decorative={false}`).
- For purely visual dividers, set `decorative`.
- In compact chrome such as toolbars, use `orientation="vertical"` with `stretch={false}`. By default a vertical divider stretches to the full flex/grid cross-axis.

### Examples

{{ src: "ui/separator/demo/basic" title: "Horizontal sections" description: "A minimal horizontal divider between related sections." }}
{{ src: "ui/separator/demo/vertical" title: "Vertical: toolbar and stretch" description: "Compare fixed-height toolbar dividers with stretching dividers between taller flex items; the toolbar buttons update the preview." }}
{{ src: "ui/separator/demo/semantic" title: "Semantic versus decorative" description: "Toggle a meaningful named separator into a purely visual divider and see how the accessible attributes change." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- By default the component renders `role="separator"` with the appropriate `aria-orientation`. Add `aria-label` when a named, meaningful boundary is needed.
- Set `decorative` for visual-only dividers. The component omits the separator role and forces `aria-hidden="true"` regardless of a conflicting inherited `aria-hidden` prop. Neither mode is keyboard-focusable by default.
- Vertical dividers default to `stretch={true}`. Set `stretch={false}` to retain the component-token height (`--pm-separator-vertical-height`) in a compact toolbar. A scoped token override works without Tailwind utilities; `h-*` classes require an application that includes the corresponding Tailwind utility output.
- The separator is a presentational divider, **not** an interactive resizing handle. The adjacent toolbar buttons in the vertical demo own their own state and events.
