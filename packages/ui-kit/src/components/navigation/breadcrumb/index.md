---
title: Breadcrumb
category: Navigation
description: Displays the path to the current resource using a hierarchy of links.
sidebar_position: 1
---

Breadcrumbs help users understand where they are in the application and provide a quick way to navigate back to parent pages. The first item is treated as the root destination and receives a Home icon. Long paths are container-responsive: the component keeps the immediate parent visible for as long as practical, collapses older ancestors into an interactive ellipsis menu, and truncates labels at natural boundaries rather than breaking long names character-by-character. At the narrowest sizes the root becomes icon-only and the ellipsis contains all omitted ancestors.

### When to use

- When the application has a deep hierarchical structure.
- To provide secondary navigation context.
- When you want to allow users to quickly jump back to any previous level in the current path.

### Examples

{{ src: "navigation/breadcrumb/demo/basic" title: "Basic Breadcrumb" description: "A basic breadcrumb with links and a current page indicator. Breadcrumbs are used to show the user's current location within a hierarchy and allow them to navigate back to parent levels." }}
{{ src: "navigation/breadcrumb/demo/separator" title: "Custom Separator" description: "Breadcrumb with a custom separator icon." }}
{{ src: "navigation/breadcrumb/demo/collapsed" title: "Intentional path omission" description: "Toggle an explicit, non-interactive omission marker to reveal the complete hierarchy. This is different from automatic responsive overflow." }}
{{ src: "navigation/breadcrumb/demo/responsive" title: "Container-responsive overflow" description: "Switch the component container between three widths to see older ancestors move into keyboard-accessible menus and exercise local simulated SPA navigation." }}

### Responsive behavior and tokens

The component responds to **its own container**, not just the viewport. At widths of 32rem and below, older ancestors become a dropdown and the Home label becomes an icon with an accessible name. At 24rem and below, the immediate parent also moves into the menu. These are existing, intentionally fixed container-query boundaries; they are not global breakpoints or a new density mode. `isEllipsis` is a separate **static, non-interactive** marker.

The default appearance uses governed component tokens. For example, use an ancestor class to change only this Breadcrumb without editing global foundation defaults:

```css
.my-breadcrumb-region {
  --pm-breadcrumb-font-size: var(--pm-text-md);
  --pm-breadcrumb-gap: var(--pm-space-3);
  --pm-breadcrumb-gap-narrow: var(--pm-space-2);
  --pm-breadcrumb-root-optical-padding-top: var(--pm-space-0);
}
```

`--pm-breadcrumb-fg`, `--pm-breadcrumb-fg-active`, `--pm-breadcrumb-item-height`, `--pm-breadcrumb-separator-size` and `--pm-breadcrumb-focus-ring` also have component-level defaults. The Home glyph uses a separate `--pm-breadcrumb-home-icon-offset-y` for its optical position; its default controls optical alignment. Both `styles.css` and `components.css` are supported.

### Host navigation

Breadcrumb links are native `<a href>` elements. With an optional
`UiNavigationProvider`, ordinary same-origin route clicks use the host's SPA
navigator; same-document fragment links, modifier clicks, and off-origin links
retain browser behaviour. The component works without a router or provider.
See the Nav Menu component guide for a host integration example.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- The breadcrumb is wrapped in a labelled `<nav>` landmark; the default label is translated through UI Kit i18n and can be overridden with `aria-label`.
- The current page is indicated using `aria-current="page"`.
- Separators are marked with `aria-hidden="true"` and `role="presentation"`.
- The compact Home destination becomes a fixed icon-only control; the text label is removed from the visual layout rather than truncated, while the link retains its accessible name.
- Responsive ellipses are buttons that open omitted ancestors using the UI Kit DropdownMenu keyboard interactions. Press Enter/Space to open, arrows to move and Escape to close; users can tab to the next control after closing.
- An item with `isEllipsis: true` is a static omitted-level marker, not a button; it has an accessible collapsed-level label.
- If the last item has an `href` and must represent the current page, explicitly set `isCurrent: true` so that it renders as non-linked text with `aria-current="page"`.
