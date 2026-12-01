# Changelog

## Unreleased

- UI Kit: center Banner message, icon and actions within each row, removing
  the fixed icon offset. Keep the icon and message together when actions wrap
  in narrow containers, and include button padding and borders in their width.

- UI Kit: center Callout message, icon and action content within each row,
  without a fixed icon offset or inline SVG baseline gap. Keep the icon and
  message together in narrow containers and include action borders and padding
  in the full-row width.

- UI Kit: `Stack` now defaults to `align="start"` in both directions. Ordinary
  actions remain content-sized in vertical stacks; explicitly set
  `align="stretch"` for columns that need to fill the cross axis. Existing
  explicit alignment, `HStack` defaults and button content justification are
  unchanged. Existing repository layouts that relied on stretching now opt in.
- UI Kit: explicit `Button fullWidth` includes padding and borders when using
  `components.css`, including buttons rendered as links via `asChild`.

## 0.1.0 — beta (planned initial release)

- Framework-independent semantic identity and extension contracts.
- Scoped internationalisation runtime, catalogues and React bindings.
- Theme-aware React UI components, form and table primitives, and design tokens.
- Operational data visualisation components and reusable graph/canvas primitives.
- Source-owned component guides, demos and a generated Storybook workshop.

This describes the intended first release scope, not a statement that the
packages are already available from npm. Subsequent package versions and release
notes will reflect changes to each independently versioned library.
