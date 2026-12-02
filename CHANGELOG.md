# Changelog

## Unreleased

## 0.1.1 — beta

Coordinated release target for `@plugmatica/ui-kit`, `@plugmatica/i18n`,
`@plugmatica/graph`, `@plugmatica/data-viz` and
`@plugmatica/semantic-contracts`. The notes describe the release contents,
not confirmation of npm publication.

### Migration notes

- `Stack` now defaults to `align="start"` in both directions, so ordinary
  actions remain content-sized. Existing column layouts that rely on implicit
  stretching must explicitly use `align="stretch"`. Existing explicit
  alignment, `HStack` defaults and button content justification are unchanged.
- Fixed Sidebar shells start at the top of the viewport. Hosts with a shared
  Topbar must explicitly set `--pm-sidebar-top-offset: var(--pm-topbar-height)`
  (or their own offset). Embedded positioning is unchanged.
- UI Kit requires `@plugmatica/i18n ^0.1.1` for the new Tabs overflow navigation
  labels. Other public dependency ranges are unchanged.
- Toast's icon-offset and close-inset tokens default to zero; dismissal is now
  in flow. Removed superseded Kbd sizing/border-mix and Tabs fade tokens. Review
  any host overrides of these internal component styles.

### UI Kit

- Stack and Button: preserve content-sized actions by default; explicit
  `Button fullWidth` includes padding and borders with `components.css`,
  including links rendered through `asChild`.
- Callout and Banner: center icons, messages and actions without fixed icon
  offsets; keep icons with their messages and contain wrapped actions.
- Checkbox, Radio and Switch: align controls to the first label line, or
  standalone description, with normal text leading. Support wrapped labels,
  descriptions and host prose styles without relying on Tailwind preflight.
  Switch mirrors its checked thumb in RTL; RadioGroup inherits direction for
  visual and Radix keyboard layout.
- Select: contain options and popup borders within the available width, use
  logical indicator placement and forward explicit direction to searchable
  Select portals.
- Toast: center single-message notifications and align detailed notifications
  around their first message; retain accessible dismissal for longer content.
- Textarea: resize using border-box measurements, scroll at `maxRows`, remeasure
  when width changes and restore native sizing when auto-resize is disabled.
  Position the character count below the editing area at inline-end.
- Dialog and Sheet: reserve space for close controls with short or absent
  visible headers.
- Timeline: keep grouped headings and connectors within logical bounds in LTR
  and RTL; implement horizontal alternating tracks, including grouped and
  bounded virtualized layouts.
- Kbd: simplify individual keycaps and transparent shortcut groups; maintain
  semantic variants for raw, parsed and manual content.
- Tabs: conditionally display scroll arrows and an accessible More tabs menu;
  reveal selected and focused tabs and inherit writing direction.
- Calendar: retain token-based event typography in month, week, day and Agenda
  views independently of the host font size.
- OTP: advance focus synchronously, handle repeated digits and native
  multi-character input, and exclude disabled codes from form submission.
- List: reset native list padding and margins within documentation prose.
- Breadcrumb: keep explicit omission and responsive overflow usable inside
  start-aligned Stacks; center Home icons and labels without duplicated optical
  offsets; size short paths intrinsically without deep-path collapse rules.
- Sidebar: remove the implicit Topbar offset for standalone fixed shells.

### i18n

- Add common `en-GB` labels for previous/next tab scrolling and the More tabs
  menu.

### Graph

- Use explicit NodeShell typography, wrap comfortable subtitles, and extend
  the accent to the full shell while retaining multiport spacing. Existing
  repository layouts that relied on Stack stretching opt in explicitly.

### Data Viz and Semantic Contracts

- Coordinated version bump only; no direct implementation changes. The
  committed semantic protocol artifact and lock remain unchanged.

### Verification

- Add and extend Chromium geometry coverage for both compiled UI stylesheets,
  including RTL, narrow layouts, field descriptions, ordinary host prose,
  header Stacks, fixed and embedded Sidebar shells, Graph node chrome, actual
  Textarea sizing and Tabs overflow helpers.
- Extend mounted React regression coverage and component documentation.
- Keep Chromium geometry verification a separate required local acceptance
  gate until the hosted browser environment is qualified. Report CDP pipe
  failures, browser exit status and stderr instead of an unhandled stream
  error. Other automatic verification and publication gates are unchanged.

## 0.1.0 — beta (initial release)

- Framework-independent semantic identity and extension contracts.
- Scoped internationalisation runtime, catalogues and React bindings.
- Theme-aware React UI components, form and table primitives, and design tokens.
- Operational data visualisation components and reusable graph/canvas primitives.
- Source-owned component guides, demos and a generated Storybook workshop.
