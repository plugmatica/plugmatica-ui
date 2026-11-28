---
title: Spacer
category: Layout
description: A non-semantic, token-sized gap along the horizontal or vertical axis.
sidebar_position: 1
---

`Spacer` inserts an empty, decorative gap whose size comes directly from the shared
`--pm-space-*` scale. It is useful between a few larger regions where explicit
separation is easier to read than repeated margins; use `Stack`'s `gap` for a
regular sequence of items.

### When to use

- **Horizontal (`axis="x"`)**: insert a fixed-width gap in a flex row, such as between two related actions. It has `height: 100%` and a token-sized width.
- **Vertical (`axis="y"`, default)**: insert a fixed-height gap between sections in a column. It has `width: 100%` and a token-sized height.
- **Nested composition**: use x and y spacers in a `Card` or `Stack` when separate regions need different spacing. A default spacer does **not** automatically push neighbours to opposite ends of a flex row. To grow into remaining space, explicitly use `className="flex-1"` (shown below).

A normal Spacer uses `flex-shrink: 0`, so its token-sized gap does not disappear
when the row is narrow. For tight or wrapping layouts, `Stack gap` is often the
more resilient choice. Avoid extra decorative elements when a parent `gap`
already expresses the intended relationship.

### Size and token mapping

| `size`         | CSS token      | Default from foundation |
| -------------- | -------------- | ----------------------- |
| `xs`           | `--pm-space-2` | 8px                     |
| `sm`           | `--pm-space-3` | 12px                    |
| `md` (default) | `--pm-space-4` | 16px                    |
| `lg`           | `--pm-space-6` | 24px                    |
| `xl`           | `--pm-space-8` | 32px                    |

The scale is shared with layout primitives rather than duplicated as a new
Spacer-only component-token family. Theme/density adjustments to the canonical
spacing scale flow through both stylesheet entrypoints. Changing a
`--pm-space-*` custom property in a scoped host also changes _other_ components
using that token, so prefer the `size` prop for local differences.

### Examples

{{ src: "layout/spacer/demo/horizontal" title: "Fixed versus flexible horizontal spacing" description: "Use a fixed gap between interactive actions, then opt into flex growth to push a progress indicator to the row end." }}
{{ src: "layout/spacer/demo/vertical" title: "Vertical size scale" description: "Compare small, medium and large gaps between real sections; the local check button has visible feedback." }}
{{ src: "layout/spacer/demo/nested" title: "Nested layout and disclosure" description: "Combine x/y spacing in a Card and Stack; an accessible Details toggle reveals locally simulated content." }}

### API reference

<!-- AUTO_PROPS -->

`Spacer` forwards its DOM ref, `className`, `style` and standard HTML attributes.
Its defaults are `axis="y"` and `size="md"`. It renders a single empty
`div` with `data-slot="spacer"`, `data-axis` and `data-size` for styling.

### Accessibility

`Spacer` is decorative and is hidden from assistive technology by default with
`aria-hidden="true"`; it must never convey the only meaningful distinction
between pieces of content. It does not render children or act as a separator,
focusable control, or landmark. Use semantic structure and headings when
separating meaningful document sections. Interactive controls in these demos
own their own labels, focus behavior and status messages.

### Stylesheet usage

Include `@plugmatica/ui-kit/styles.css` if your host needs the Tailwind layout
utilities (`flex`, `flex-1`, `gap-3`, etc.) appearing in demos. The component's
`pm-spacer` selectors and foundation tokens are also included in
`@plugmatica/ui-kit/components.css`, but that lighter entrypoint does not
publish all host layout utilities. Neither entrypoint requires a new Spacer-only
token namespace.
