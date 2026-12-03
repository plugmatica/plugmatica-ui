---
title: Scroll Area
category: Layout
description: A wrapper component that provides custom-styled, accessible scrollbars for content that exceeds its container's dimensions.
sidebar_position: 1
---

A wrapper component that provides custom-styled, accessible scrollbars for content that exceeds its container's dimensions. It aims to improve visual consistency in complex layouts with many nested scrolling regions.

### Design Tokens

The Scroll Area uses its own component-level tokens:

- `--pm-scroll-area-scrollbar-size`: Controls the width (vertical) or height (horizontal) of the scrollbar.
- `--pm-scroll-area-thumb-bg`: Background color of the scrollbar thumb.
- `--pm-scroll-area-thumb-bg-hover`: Background color of the thumb on hover.
- `--pm-scroll-area-track-bg`: Background color of the scrollbar track.
- `--pm-scroll-area-thumb-radius`: Border radius of the scrollbar thumb.

### When to use

- When a constrained panel needs styled scrollbars without changing its content semantics.
- For menus, inspectors, logs, or side panels with content that can exceed the available size.
- Use native document scrolling instead when the entire page is the scroll container.

### API Highlights

- **Orientation**: Supports `vertical` (default), `horizontal`, or `both` scroll axes.
- **Visibility**: Configurable visibility modes (`auto`, `hidden`). Use `hidden` to maintain functionality while hiding the scrollbar visually.
- **Show Shadow**: Optional edge overlays on whichever axes can still scroll; the left/right shadows also respect RTL horizontal scroll positions.

- **Sizing**: Set `width` and/or `height` using CSS pixels or CSS lengths. Width is bounded by the containing inline space.
- **Viewport accessibility**: Pass `viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Activity log" }}` to name and focus the actual scrollable viewport.

### Examples

{{ src: "ui/scroll-area/demo/basic" title: "Basic Vertical Scroll" description: "Basic custom scroll area." }}
{{ src: "ui/scroll-area/demo/horizontal" title: "Horizontal Scroll" description: "Switch LTR/RTL direction and inspect horizontal edge shadows while scrolling." }}
{{ src: "ui/scroll-area/demo/both" title: "Both Axes" description: "A two-dimensional schedule larger than its viewport, with scroll hints on both axes." }}
{{ src: "ui/scroll-area/demo/shadow" title: "Shadow Overlay" description: "Top and bottom shadows indicating more content." }}
{{ src: "ui/scroll-area/demo/hidden" title: "Hidden Scrollbars" description: "Toggle scrollbar visibility without preventing scroll or changing the content." }}

### Implementation notes

Give a scrollable panel an explicit size (for example, a bounded height or width) and place overflowing content inside it. Set `orientation="both"` only when content really exceeds the viewport on two axes. `visibility="hidden"` affects the visual scrollbar, not the ability to scroll, and `showShadow` is decorative (`aria-hidden`). It does not replace visible instructions for keyboard users.

A label on `ScrollArea`'s **root** is not a label on Radix's inner scrollable viewport. Use `viewportProps` to give a static scrollable region an accessible name and keyboard focus. When it contains interactive content, preserve the appropriate tab sequence rather than automatically adding another tab stop. The horizontal example shows runtime LTR/RTL switching; shadows follow physical edges, not start/end logical order.

Horizontal and two-axis modes measure the natural inline extent of the content instead of compressing it into the viewport. Short content still fills the available width. Use a vertical-only region if the contents should wrap to the viewport width.

The both-axes example composes five columns of cards with Stack so the contents naturally exceed the bounded viewport on both axes. Use Card for the surrounding surface and Stack for inner content spacing; ScrollArea owns scrolling, not decorative chrome.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Radix Scroll Area keeps content in a native scrollable viewport while providing custom visual scrollbars.
- Ensure interactive content inside the viewport remains reachable by keyboard; do not rely on the scrollbar thumb itself as the only way to navigate content.
- Give a constrained scroll region an accessible label when its purpose is not clear from the surrounding content.
