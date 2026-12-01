# Changelog

## Unreleased

- UI Kit: resize Textarea using border-box content measurements, scroll at
  `maxRows`, remeasure when width changes and restore native sizing when
  disabled. Keep the character count below the editing area at inline-end.
- UI Kit: reserve space for Dialog and Sheet close controls even when the
  visible header is absent or shorter than the button.
- UI Kit: keep grouped Timeline headings and connectors inside their
  logical layout in LTR and RTL, including long translations.
- Verification: extend the browser geometry suite with the Textarea sizing
  helper, Dialog, Sheet and grouped Timeline regressions.

- UI Kit: align Checkbox, Radio and Switch controls with the first line of
  their label (or standalone description), including wrapped translations.
  Reset native control padding without relying on Tailwind preflight.
- UI Kit: mirror the checked Switch thumb in RTL direction scopes.
- UI Kit: contain Select options and popup borders within the available width,
  use logical indicator placement, and forward explicit direction to the
  searchable Select portal.
- UI Kit: align single-message Toast content, icon and dismissal; align
  detailed notifications around their first message and keep dismissal near
  the top of long content. The existing Toast icon offset and close inset
  tokens now default to zero. Dismissal uses an in-flow grid track.
- Verification: add a real Chromium geometry check against both built UI Kit
  stylesheet entrypoints, covering the alignment and RTL regressions above
  plus Stack, full-width Button, Callout and Banner.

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
