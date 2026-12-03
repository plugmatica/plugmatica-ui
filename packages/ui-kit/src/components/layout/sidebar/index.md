---
title: Sidebar
category: Layout
description: A collapsible, responsive application sidebar for navigation and tools.
sidebar_position: 1
---

The `Sidebar` component is a robust layout element designed for primary application navigation. It supports collapsible states, mobile responsiveness, and multiple visual variants.

### When to use

- As the primary navigation hub for complex applications.
- To house filters, settings, or secondary tools in a dedicated panel.
- When you need a persistent navigation area that can be minimized to save screen real estate.

### API Highlights

- **Provider**: Wrap the sidebar region in `SidebarProvider` to manage layout state. The application itself should already be wrapped once in `TooltipProvider`, which supplies rail-label tooltips for Sidebar/NavMenu and other UI Kit tooltip consumers.
- **Props-First API**: Define application navigation with `navigation`, shell structure with `header`/`footer`, and optional structural content with `items`. Navigation entries use the same `NavMenuItemData` model as `NavMenu`; footer actions and user/account blocks have Sidebar-aware props-first models.
- **Navigation behavior**: Sidebar delegates item rendering, native links, hierarchy, active state, badges, extensions, and selection semantics to `NavMenu`; `href` renders a real anchor and `onClick` supports action-style leaves.
- **Rail behavior**: `collapsible="icon"` exposes one Sidebar presentation state to navigation and footer primitives. NavMenu switches to `display="icon"`; `SidebarAction` uses its icon or generated initials; `SidebarUser` keeps only its avatar (with initials fallback). Right-hand sidebars automatically place rail tooltips/flyouts to the left.
- **Mobile navigation**: the mobile Sheet always renders NavMenu in `display="full"`, so hierarchy uses touch-friendly inline disclosure rather than desktop rail flyouts.
- **Collapsible**: Choose between `offcanvas` (hidden), `icon` (collapsed to icons), or `none` behaviors.
- **Variants**: Supports `sidebar`, `floating`, and `inset` visual styles.

### Usage (Props-First)

The recommended application-shell approach is to use the data-driven API by passing `header`, `navigation`, and `footer` props to the `Sidebar` component. Use `items` when the sidebar also needs Sidebar-specific groups, separators, or custom structural content.

```tsx
import { Sidebar, SidebarProvider, Icons } from "@plugmatica/ui-kit";

export function AppSidebar() {
  return (
    <SidebarProvider>
      <Sidebar
        header={{
          label: "Plugmatica",
          icon: <Icons.PlugZap />,
        }}
        navigation={{
          ariaLabel: "Platform navigation",
          items: [
            {
              id: "dashboard",
              label: "Dashboard",
              icon: <Icons.Home />,
              href: "/dashboard",
            },
            {
              id: "resources",
              label: "Resources",
              icon: <Icons.Book />,
              children: [
                { id: "docs", label: "Documentation", href: "/docs" },
                { id: "api", label: "API Reference", href: "/api" },
              ],
            },
          ],
        }}
        footer={{
          user: {
            name: "Jane Doe",
            email: "jane@example.com",
            avatar: "/avatars/jane.jpg",
          },
        }}
      />
    </SidebarProvider>
  );
}
```

The footer is presentation-aware. Prefer the props-first model when the footer is a standard action or user/account block:

```tsx
<Sidebar
  collapsible="icon"
  footer={{
    action: {
      label: "Manage account",
      onClick: openAccount,
    },
  }}
/>
```

In full and mobile presentation this renders the full label. In the icon rail it renders `MA` using the same `getInitials()` helper used by `Avatar`. Supplying `icon` overrides that generated fallback and is used in both full and rail presentation.

For a user footer, the Sidebar owns the same transition:

```tsx
<Sidebar
  footer={{
    user: {
      name: "Jane Doe",
      email: "jane@example.com",
      avatar: "/avatars/jane.jpg",
      onClick: openAccountMenu,
    },
  }}
/>
```

Composition remains available without pretending footer content is navigation. `SidebarAction` and `SidebarUser` consume Sidebar presentation directly when placed inside `SidebarFooter`:

```tsx
<Sidebar>
  <SidebarFooter>
    <SidebarUser
      name="Jane Doe"
      email="jane@example.com"
      onClick={openAccountMenu}
    />
  </SidebarFooter>
</Sidebar>
```

Arbitrary custom footer children are still supported, but custom components own their own compact rendering unless they use these Sidebar-aware primitives.

### Examples

{{ src: "layout/sidebar/demo/basic" title: "Plugin navigation, search and collapse" description: "Choose a destination, filter the navigation list, and collapse to an icon rail. The footer action automatically changes from Manage account to its MA compact fallback." }}
{{ src: "layout/sidebar/demo/variants" title: "Visual Variants" description: "Comparison of the three visual variants: standard sidebar, floating, and inset." }}
{{ src: "layout/sidebar/demo/collapsible" title: "Collapsible Behaviors" description: "Compare collapse modes with a Sidebar-aware user footer: full mode shows identity details while icon rail mode keeps only the avatar/initials." }}

### Scoped styling and tokens

Sidebar's reusable sizing and presentation decisions live in `component-tokens.css` rather than relying on host-specific overrides. You can adjust the panel without replacing its CSS rules:

```tsx
<SidebarProvider className="workspace-sidebar">
  <Sidebar position="embedded" collapsible="icon" variant="floating" />
  <SidebarInset>Workspace content</SidebarInset>
</SidebarProvider>
```

```css
.workspace-sidebar {
  --pm-sidebar-width: 15rem;
  --pm-sidebar-floating-padding: var(--pm-space-3);
  --pm-sidebar-section-gap: var(--pm-space-3);
  --pm-sidebar-brand-max-width: 14rem;
  --pm-sidebar-user-gap: var(--pm-space-3);
  --pm-sidebar-user-padding: var(--pm-space-2);
  --pm-sidebar-label-radius: var(--pm-radius-sm);
  --pm-sidebar-focus-ring: 0 0 0 var(--pm-ring-width)
    hsl(var(--pm-sidebar-ring));
}
```

Sidebar text sizes, row gaps and border widths are now governed by the shared
primitive/type scale or Sidebar aliases. The Sidebar user and label radius uses
`--pm-radius-sm` (4px): the original Tailwind `rounded-md` compiled to 4px in this
workspace, not the 6px `--pm-radius-md` primitive. That distinction preserves
the Sidebar visual defaults. Keyboard focus on group labels/actions uses the shared
Sidebar ring token; hover/focus should be tested in the live application.

The floating/inset collapsed rail width is derived from `--pm-sidebar-width-icon` plus twice `--pm-sidebar-floating-padding`. Overriding the padding changes both the visible gutter and collapsed shell width. Theme colours continue to derive from Sidebar semantic HSL tokens.

#### Fixed Sidebar and shared Topbar

The default `position="fixed"` places the Sidebar at the top of the viewport
and extends it to the bottom, without reserving space for a Topbar. The
Sidebar does not infer whether a host application renders a Topbar from the
presence of a global height token.

If a host actually renders a full-width, fixed Topbar above the Sidebar,
explicitly scope the offset to that shell:

```css
.shell-with-topbar {
  --pm-sidebar-top-offset: var(--pm-topbar-height);
}
```

Apply `shell-with-topbar` to `SidebarProvider` (or a containing element).
The host remains responsible for positioning its Topbar and main content.
A different header height can be supplied through the same token. Embedded
sidebars ignore the viewport offset and remain bounded by their host.
Applications that previously relied on the implicit Topbar offset should
opt in explicitly.

### Demo guidance

The **navigation** demo filters parent and child destinations, updates selection for both top-level and nested leaves, displays an empty-search result, and toggles the rail. These are local preview actions, not real URL navigation. The **collapse** demo compares off-canvas, icon and non-collapsible modes and only shows the trigger when there is something to toggle. The **variants** demo changes the shell presentation and demonstrates independent navigation selection without placeholder menu rows. These examples use local illustrative state, not application routing or persisted preferences.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- The desktop Sidebar is an `<aside>` landmark with a localized default accessible name; pass `aria-label` when a more specific landmark name is useful.
- Leaf destinations are native links and full-mode hierarchy parents are native disclosure buttons. In desktop rail mode, hierarchy parents open an anchored flyout and focus returns to the rail trigger when it closes.
- Collapsed full-mode hierarchy content is inert, so hidden descendants do not remain in the keyboard order. Mobile Sheet navigation remains full-width and expands inline.
- The toggle is a native button with a localized accessible name and supports the provider's `Ctrl/Cmd+B` shortcut.
- Group icon actions require a `label`, which becomes their accessible name and native title.

### Layout and state contracts

Embedded sidebars participate in their parent's flex layout; use a bounded parent for a scrolling workspace. The provider does not force viewport height. The runtime shell supplies `min-h-svh`; bounded previews supply their own height. Non-collapsible sidebars retain side, position and variant styling.

`onOpenChange` alone observes internal state. Supplying `open` makes the owner responsible for updates. Ctrl/Cmd+B applies only while focus is inside the relevant provider and outside editable controls. The provider is keyboard-focusable by default while the shortcut is enabled; Tab to the shell or its trigger before using it. Repeated keydown events and other modifiers are ignored. Set `keyboardShortcut={false}` to disable the shortcut (including the default tab stop); browsers or assistive technology may reserve shortcuts before dispatching them to the page. UI-kit does not write a shared sidebar cookie. Persist controlled state explicitly in the shell if needed.

Mobile mode applies below 768px; 768px itself uses desktop layout, matching the CSS breakpoint. Inset spacing is side-aware, so right-hand sidebars no longer inherit left-sidebar margin assumptions.

For a bounded embedded shell, pass `height={400}` (or another CSS height) to SidebarProvider, and use `position="embedded"` on Sidebar. The navigation area and the inset can scroll within that height. Omitting `height` preserves the natural shell sizing; existing explicit consumer `style` overrides are supported. The fixed floating/inset rail reserves the full painted width, including its gutters. Long brand labels truncate inside their own header row.
