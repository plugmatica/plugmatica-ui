---
title: Popover
category: Overlays
description: A contextual, focus-managed portalled surface for short interactive forms and information.
sidebar_position: 1
---

`Popover` renders contextual content relative to a trigger or anchor. It is built on Radix Popover and is **not** a modal Dialog: use `Dialog` for tasks requiring a dedicated blocking flow, and `DropdownMenu` for commands with menu roles, arrow navigation, typeahead and disabled-item semantics.

### When to use

Choose a Popover for short, non-modal contextual information or an editable setting tied to a trigger. Choose Dialog for a blocking decision and DropdownMenu for command lists.

### API and composition

- `Popover` (`open`, `defaultOpen`, `onOpenChange`) manages controlled or uncontrolled state.
- `PopoverTrigger asChild` gives a semantic `Button` trigger behavior and expanded-state ARIA attributes.
- `PopoverAnchor asChild` positions externally controlled content; the application must handle opening, labelling and anchor focus explicitly. Do **not** put an `onClick` on `PopoverAnchor` and expect automatic trigger behavior.
- `PopoverContent` accepts `side`, `align`, `sideOffset`, `onOpenAutoFocus`, `onCloseAutoFocus`, `onEscapeKeyDown` and the underlying Radix collision props. Content is portalled to the document body and may flip to remain visible. Its surface uses `--pm-popover-*` tokens.
- By default, the surface has a token-driven minimum width; on small viewports its width and height are clamped to the available Radix collision space and the viewport safe inset, and tall content scrolls inside the panel. Long unbroken text wraps and the default surface uses the shared sans-serif font even when the host uses another font. Consumers can use `className`/`style` to set their own width, but should not disable safe overflow behavior without a reason.
- `PopoverContent asChild` delegates rendering of the content element to your child and intentionally omits the built-in `pm-popover-surface` styling; the child must provide an accessible, responsive surface.

### Examples

{{ src: "overlay/popover/demo/basic" title: "Uncontrolled, editable popover" description: "Edit two draft values inside an uncontrolled popover and observe local preview feedback." }}
{{ src: "overlay/popover/demo/controlled" title: "Externally controlled anchor" description: "Coordinate open state and a locally saved setting using PopoverAnchor instead of a trigger." }}
{{ src: "overlay/popover/demo/placements" title: "Placement and collision" description: "Compare side placement, side offsets and viewport-driven flipping with working triggers." }}

### Tokens and responsive behavior

`--pm-popover-bg`, `--pm-popover-fg`, `--pm-popover-border`, `--pm-popover-radius`, `--pm-popover-shadow`, `--pm-popover-z`, `--pm-popover-min-width`, `--pm-popover-padding-x`, `--pm-popover-padding-y`, `--pm-popover-font-size`, `--pm-popover-line-height`, `--pm-popover-viewport-inset`, and `--pm-popover-motion-scale` map the visual decisions to the foundation. A scoped override such as `style={{ "--pm-popover-viewport-inset": "24px" } as React.CSSProperties}` can be supplied on a host; portal content needs the override on the portalled element itself or a shared ancestor such as `document.documentElement`.

### Accessibility

Radix moves focus into content and restores it when dismissed for a normal trigger. `Escape` and outside interaction dismiss by default; consumers can customize those callbacks. Use public Form and registered fields for submission; consume the validated values in `onSubmit`. Name any form controls, ensure content fits at mobile width and 200% zoom, and avoid nesting focus traps by default. For Select in a modal Dialog, verify the full combined portal interaction in the host. Respect `prefers-reduced-motion`, which disables enter/exit animations.

### API reference

<!-- AUTO_PROPS -->
