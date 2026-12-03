---
title: Page
category: Layout
description: The standard semantic top-level page surface for Plugmatica applications.
sidebar_position: 1
---

`Page` is the standard top-level semantic container for an application page. It owns the standard application content inset and vertical page rhythm and, more importantly, establishes the page as a public Plugmatica extension surface.

Use `Page` for real application pages that should participate in the platform extension model. Do not use it as a private layout wrapper and then attempt to hide its extension topology.

### When to use

- As the root semantic container for a plugin page.
- When the page should receive the standard responsive Plugmatica content padding without plugin-specific wrapper CSS.
- When page sections should be available to ordered extension contributions.
- To compose `PageHeader`, grids, cards, panels, tables, and other semantic page content.
- When the compiler should derive the page's public extension identity from route/page metadata.

### Layout contract

`Page` renders a `div`, not a native `<main>` element. Set `role="main"` on the root when a standalone page needs a main landmark, or leave the host's existing main landmark in charge. The embedded docs previews use named regions rather than introducing a second main landmark. The `PageHeader` supplies an `h1` but does not create the main landmark.

`Page` owns the normal application-page content inset. Desktop layouts use the standard page spacing token and compact viewports reduce that inset automatically. Plugins should not add another outer padding wrapper around a semantic `Page`; domain CSS should only describe the composition inside the page.

Full-bleed or implementation-only layouts should use the appropriate layout primitives instead of fighting the semantic page contract. The page uses `--pm-page-gap` for space **between direct owner children**, `--pm-page-padding` for standard viewport insets and `--pm-page-padding-compact` at viewport widths of 48rem and below. Scoped CSS custom-property overrides are supported; the 48rem threshold itself is a fixed viewport media-query condition, not a container query.

### Extensibility

`Page` is extensible by construction.

In the normal case, the compiler derives its structural extension identity from the enclosing route/page metadata, so application code should usually be as simple as:

```tsx
<Page>
  <PageHeader title="Customers" />
  <Grid>...</Grid>
</Page>
```

Use the explicit `extension` prop only when the generated structural identity needs an intentional stable override.

The standard page topology includes:

- `before` — content rendered before the ordered page items.
- `items` — the ordered collection of owner and contributed page items.
- `after` — content rendered after the ordered page items.

Statically known direct semantic children become owner anchors for the `items` collection. Give dynamically reordered direct children stable React keys (or meaningful semantic `instanceKey` values) so their owner identities remain stable. Extensions can place contributions before or after those anchors using the canonical ordered-collection rules. Unknown static anchors are build errors; dynamic placement failures surface as runtime diagnostics rather than silently degrading ordering.

For repeated runtime instances, keep the public extension identity stable and pass runtime identity through `instanceKey` and `extensionContext`.

### Examples

{{ src: "layout/page/demo/basic" title: "Basic Application Page" description: "Compose a semantic customer page with a live local reporting-period selector and activity details." }}
{{ src: "layout/page/demo/sections" title: "Ordered Page Sections" description: "Reorder and conditionally show owner sections while retaining Page spacing and document order." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- `Page` is a `div` layout container and does not implicitly create a main landmark; add `role="main"` where appropriate, without duplicating an existing host main landmark.
- Keep headings in a logical hierarchy; `PageHeader` provides the primary page heading.
- Preserve a logical DOM order for page sections even when visual layouts use grids.
- Keep interactive controls reachable in their natural tab order. Reordering owner sections changes DOM/reading order, not just CSS presentation.
- Do not rely on extension placement to repair an otherwise confusing reading or keyboard order.

The live Page examples use public Select controls for reporting period and section ordering, with Stack for control groups and Typography for associated labels. No utility classes are needed.
