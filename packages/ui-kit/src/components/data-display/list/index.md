---
title: List
category: Data Display
description: Props-first dense object list for scalable application and plugin collections.
sidebar_position: 1
---

`List` fills the space between a rich `Card` and a column-oriented `DataTable`. It is the standard dense collection primitive for objects with identity, supporting text, metadata, navigation, and lightweight actions.

### When to use

- Application launchers and directories.
- Dense collections of plugins, files, people, environments, or other objects.
- Collections that need more structure than plain text but do not naturally form a table.

Use `NavMenu` for navigation hierarchy, `Card` for rich standalone surfaces, and `DataTable` when users need column comparison, sorting, filtering, or pagination.

### API reference

<!-- AUTO_PROPS -->

The public API is data driven. Supply `items` with `title`, `description`, `leading`, `metadata`, `trailing`, `href`, and structured `actions`; application/plugin code should not need to compose the internal row layout.

### Examples

{{ src: "data-display/list/demo/basic" title: "Application directory" description: "Shows a local interactive collection without external navigation dependencies." }}
{{ src: "data-display/list/demo/density" title: "Density and variants" description: "Compare compact, default and relaxed row spacing without changing collection semantics." }}
{{ src: "data-display/list/demo/actions" title: "Structured actions" description: "Use separate row action buttons and observe visible local feedback while disabled rows remain inactive." }}

### Interaction and layout

Provide stable `id` values and use `onItemSelect(item)` to respond to row activation. A row with `href` retains native link behavior; the basic example uses local anchor targets deliberately rather than claiming a backend navigation. When a row has `actions`, handle `onAction(item, action)` and expose a visible response as in the actions example. The action buttons are not nested inside the link.

The semantic list resets native `ul` margins, padding and markers, including within ordinary unlayered prose styles. Only row padding is intentional. `density` adjusts item padding through existing List tokens (`compact`, `default`, `relaxed`); no density defaults have changed. `variant` controls visual surface treatment separately. At small container widths, auxiliary content may wrap or stack; leave room for keyboard focus. Leading/trailing/metadata/description nodes treat numeric `0` as content, not as absent. Use logical positioning and check RTL content in your host page.

### Accessibility

- The collection uses semantic `<ul>` / `<li>` markup.
- Native destinations remain `<a>` elements and command rows use native `<button>` elements.
- Structured actions are separate controls rather than nested interactive elements.
- Disabled destinations are removed from keyboard focus and expose `aria-disabled`.
- Use `aria-label` on the List when surrounding context does not already identify the collection.
