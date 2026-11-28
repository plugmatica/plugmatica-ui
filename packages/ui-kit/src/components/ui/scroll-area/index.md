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

### Examples

{{ src: "ui/scroll-area/demo/basic" title: "Basic Vertical Scroll" description: "Basic custom scroll area." }}
{{ src: "ui/scroll-area/demo/horizontal" title: "Horizontal Scroll" description: "Switch LTR/RTL direction and inspect horizontal edge shadows while scrolling." }}
{{ src: "ui/scroll-area/demo/both" title: "Both Axes" description: "A two-dimensional schedule larger than its viewport, with scroll hints on both axes." }}
{{ src: "ui/scroll-area/demo/shadow" title: "Shadow Overlay" description: "Top and bottom shadows indicating more content." }}
{{ src: "ui/scroll-area/demo/hidden" title: "Hidden Scrollbars" description: "Toggle scrollbar visibility without preventing scroll or changing the content." }}

### Implementation notes

Give a scrollable panel an explicit size (for example, a bounded height or width) and place overflowing content inside it. Set `orientation="both"` only when content really exceeds the viewport on two axes. `visibility="hidden"` affects the visual scrollbar, not the ability to scroll, and `showShadow` is decorative (`aria-hidden`). It does not replace visible instructions for keyboard users.

A label on `ScrollArea`'s **root** is not a label on Radix's inner scrollable viewport. If a region needs a name, place it in a labelled `<section role="region" aria-label="…">` and ensure meaningful content inside can receive keyboard focus. The horizontal example shows runtime LTR/RTL switching; shadows follow physical edges, not start/end logical order. Container sizing is caller-owned and no scrollbar width default was changed.

The both-axes demo intentionally fixes its larger _content_ to 500 × 500 CSS pixels to demonstrate overflow; this is fixture geometry, not a new component size token.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Radix Scroll Area keeps content in a native scrollable viewport while providing custom visual scrollbars.
- Ensure interactive content inside the viewport remains reachable by keyboard; do not rely on the scrollbar thumb itself as the only way to navigate content.
- Give a constrained scroll region an accessible label when its purpose is not clear from the surrounding content.
