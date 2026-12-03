---
title: Nav Menu
category: Navigation
description: Native application navigation for links, actions, and hierarchical disclosure groups.
sidebar_position: 1
---

`NavMenu` is the standard navigation-list primitive for Plugmatica application chrome. Its primary API is props-first through `items`, with recursive child items for hierarchical navigation. Composition remains available when a navigation row needs custom React structure.

### When to use

- For application and plugin navigation lists.
- In sidebars and other persistent navigation regions.
- When navigation is hierarchical and parent rows need to disclose child destinations.

Do not use `NavMenu` as an action menu. Use `DropdownMenu` when the interaction is a menu of commands rather than navigation.

### API highlights

- **Native destinations**: leaf items with `href` render as real `<a>` elements. This preserves browser behaviour such as copy-link, open-in-new-tab, modifier clicks, and link semantics.
- **Host-style isolation**: native anchors keep NavMenu foreground, active, hover, and visited presentation instead of inheriting document-link colours from the host application.
- **Host SPA navigation**: same-origin plain-primary link activation is upgraded through `UiNavigationProvider` when the runtime shell supplies one. Modified clicks, downloads, same-document fragment links and external/targeted links keep native browser behaviour.
- **Actions**: leaf items with `onClick` and no `href` render as native buttons.
- **Static rows**: an item without `href`, `onClick`, or children is not placed in the tab order merely because it looks like a navigation row.
- **Props-first hierarchy**: `items` uses the recursive `NavMenuItemData` contract. Every item can provide `children`, so the same props-first model supports multiple navigation levels without switching to composition. Parent rows render disclosure buttons with `aria-expanded`/`aria-controls`; their nested list becomes inert while collapsed.
- **Disclosure control**: data-driven parent items support `open`, `defaultOpen`, and `onOpenChange`, matching the composed `NavMenuItem` disclosure API.
- **Variants**: `default`, `soft`, and `pill` share the same semantic token contract; `items[].variant` can override the list default. An active item retains its selected treatment on hover.
- **Footer navigation**: `footerItems` renders a separated list with its own `onFooterItemSelect` callback (or falls back to `onItemSelect`). A numeric badge of `0` is deliberately rendered, not hidden by a truthiness check.
- **Presentation**: `display="full"` renders normal inline disclosure. `display="icon"` keeps labels accessible, centres icon targets, and opens hierarchy parents in an anchored navigation flyout without widening the host rail. Label-only items use the same initials helper as Avatar (`Manage account` → `MA`, `Account` → `AC`) so an icon rail never produces a blank destination.
- **Flyout hierarchy**: icon-mode flyouts render the child tree in full presentation. Additional hierarchy inside the flyout continues as inline disclosure, so deep navigation remains readable without cascading tiny rails. Use `flyoutSide="left" | "right"` when the compact menu is anchored to the opposite side of the viewport.
- **Tooltips**: `NavMenuItem.tooltip` is attached to the real anchor/button. Icon display automatically falls back to the item label when no explicit tooltip is supplied. Wrap the application once in `TooltipProvider`; `NavMenu` deliberately does not create its own provider boundary.

### Host navigation integration

The UI Kit does not depend on a router. Host applications can provide an SPA
navigator at the application boundary; standalone components keep ordinary
anchor navigation when no host is provided. Both `NavMenu` (props-first and
composed) and `Breadcrumb` use this optional context.

```tsx
import { NavMenu, UiNavigationProvider } from "@plugmatica/ui-kit";

<UiNavigationProvider navigate={(to, options) => router.navigate({ to, replace: options?.replace })}>
  <nav aria-label="Workspace">
    <NavMenu items={[{ id: "dashboard", label: "Dashboard", href: "/dashboard" }]} />
  </nav>
</UiNavigationProvider>
```

Here `router` is the host application's own navigator, not an export of the
UI Kit. Do not intercept downloads (`download`), off-origin links, new-tab
links or same-page anchors (`#details`); users must retain native browser
semantics. A runtime with deployment-specific mount paths must also guard
cross-context navigation at its routing boundary.

### Extensibility

`NavMenu` is the standard `nav_menu` semantic surface. Owner and contributed navigation entries share ordered `items` / `footer.items` collections, and semantic item activation runs through `nav_menu.select`. The host router transition remains infrastructure rather than a duplicate UI operation.

### Examples

{{ src: "navigation/nav-menu/demo/basic" title: "Action navigation and footer" description: "Props-first, working local selection; active rows, numeric badge, disclosure, and footer selection callbacks." }}
{{ src: "navigation/nav-menu/demo/links" title: "Native links and host navigation" description: "Link semantics, optional local route simulation, and real same-page fragment behavior without leaving documentation." }}
{{ src: "navigation/nav-menu/demo/variants" title: "Interactive visual variants" description: "Compare default, soft and pill with independently selectable active items." }}
{{ src: "navigation/nav-menu/demo/nested" title: "Controlled nested disclosures" description: "Controlled Projects and uncontrolled deeper groups, with three levels, truncation and local selection feedback." }}
{{ src: "navigation/nav-menu/demo/icon-display" title: "Full / icon rail and flyout" description: "Switch display modes, explore initials tooltips, open the nested flyout, select a child and observe its local outcome." }}

### Token ownership and host styling

The shared token graph in `foundations/tokens/tokens.css` and `component-tokens.css` controls navigation colour, spacing, typography, icon target size, focus and motion. Default item and footer styles are the same in `styles.css` and `components.css`; a consumer may override a NavMenu-specific token on a surrounding navigation region without changing the global primitive scale:

```tsx
<nav aria-label="Navigation" className="workspace-navigation">
  <NavMenu items={[{ id: "reports", label: "Reports", href: "/reports" }]} />
</nav>
```

```css
.workspace-navigation {
  --pm-nav-item-font-size: var(--pm-text-md);
  --pm-nav-flyout-width: 20rem;
  --pm-nav-display-icon-item-size: var(--pm-size-5);
}
```

The flyout width is limited by the viewport gutter token `--pm-nav-flyout-viewport-gutter`. Icon-mode flyout positioning uses Radix Popover's numeric `sideOffset` and `collisionPadding` geometry inputs (currently 8px / 12px, aligned with the shared spacing scale), not CSS custom-property strings. Those third-party numeric interfaces are explicitly tracked as integration exceptions, not independent colour/density defaults. NavMenu does not implement roving tab stops or `menuitem` roles: it is normal site/application navigation, not an ARIA command menu.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Menu structure uses semantic `<ul>` and `<li>` elements. Place it inside an appropriately labelled navigation or sidebar landmark when it represents application navigation.
- Leaf destinations are native links; action-only leaves and hierarchy parents are native buttons.
- Active destinations expose `aria-current="page"`.
- Full-mode collapsible parents expose `aria-expanded` and `aria-controls`; closed descendants are inert and cannot remain keyboard-focusable off screen. Icon-mode parents use the Popover trigger/focus contract and expose their child navigation in an anchored flyout.
- Navigation lists intentionally retain normal document/link keyboard behaviour rather than implementing ARIA `menu` arrow-key semantics. `DropdownMenu` owns command-menu behaviour.

Nested navigation uses logical inline-start margin and padding in both the component stylesheet and host-list reset. Closed disclosure arrows mirror in RTL; open arrows point down in either direction. The examples use public Stack landmarks, Cards and Grid rather than manually styling a nav wrapper.
