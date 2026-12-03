# Changelog

## 0.1.2 — beta

Coordinated release target for all five public packages. The private workspace
remains at `0.0.0`; public dependency ranges and the canonical protocol pin
are unchanged. These notes describe the release contents, not confirmation of
npm publication.

### Migration notes

- Column Stack restores the `stretch` default; use `align="start"` to retain
  intentionally content-sized columns from 0.1.1.
- Import exactly one UI Kit stylesheet. Both now compile owner implementation
  utilities only; consumers must supply their own application utilities and
  must not rely on incidental demo-generated classes. Only `styles.css` adds
  Tailwind preflight.
- Command and searchable Select options use ordinary option rows rather than
  native Button elements; use their public selection APIs and accessible roles.
- Pagination is shared with the DataTable footer; its public page numbers are
  one-based, while TanStack pagination state remains zero-based.

### Standalone composition — batch 1 (Stack, Container, Grid, Spacer, Typography)

- Restore the 0.1.0 column Stack default (`stretch`); row and explicit alignment are unchanged. Use `align="start"` to preserve a deliberately content-sized 0.1.1 column or a nested horizontal Stack for a local action. Stack now uses border-box sizing and constrains its inline extent.
- Container can shrink within a containing layout; all Grid modes let direct items shrink to their tracks; Typography wraps long unbroken content unless `nowrap` or `truncate` is requested.
- Rewrite all 19 demos for these five groups without utility classes or private selectors. Use fixed Spacer gaps and Stack justification for flexible separation. The two resizable Grid previews initially used native hosts; batch 2 replaces those with public Stack sizing.
- Enforce the migrated demo scope in source verification. Other demo groups and their Storybook utility generation remain pending migration.

### Standalone composition — batch 2 (Card, Button, Icons, Skeleton, ScrollArea)

- Replace all native presentation and disclosure wrappers in the first five migrated groups with public UI Kit components. Grid previews use Stack sizing and Form instead of native hosts. Real anchors remain only as the semantic child required by Button's `asChild` link API.
- Add optional `Stack.width`, `Skeleton.width`/`height`, `ScrollArea.width`/`height` and `viewportProps`, and `Icon.tone`. Preserve explicit consumer style overrides. Skeleton has a visible default; Icon defaults to a real 16px SVG rather than utility sizing; ScrollArea bounds its own width and can name/focus its scrollable viewport.
- Normalize native Button and asChild anchor box sizing, font and text decoration without preflight. Remove Card gutters for absent extension regions and prevent divider leakage into nested Cards; use existing Card variants, density, insets and layout composition instead of overriding Card styles.
- Migrate 29 additional demos and expand the no-native-wrapper/no-presentation-override guard to all ten groups (48 demos).

### Standalone composition — batch 3 (Input, Textarea, Select, Checkbox, Radio)

- Correct horizontal and two-axis ScrollArea content measurement so natural-width cards remain readable, rather than shrinking into the viewport. Test individual card and label geometry as well as reachable scroll extents.
- Migrate all 23 demos in the five input groups to public components only. Preserve labelled controls, native submission examples, local validation, description alignment and asynchronous Select search. Accept the previously reviewed batch 2 API changes and regenerate the approved public API baseline.
- Normalize Input, Textarea and Select font families; retain searchable Select size presets and show invalid trigger styling. Use public Button actions inside Input adornment slots and separate same-side affixes from actions.
- Keep the previously accepted Checkbox and Radio control alignment and RTL behaviour unchanged. Expand the pure component composition guard to 15 groups (71 demos).

### Standalone composition — batch 4 (Switch, PasswordInput, SearchInput, NumberInput, OtpInput)

- Searchable Select options now use content-sized rows with normal line height, token-driven vertical padding and bounded label/description widths, independently of Button's fixed height. Constrain the result list to the popup's available height while retaining the search input and paging action.
- Use registered `Form.Select` and `Form.Radio` fields and the typed `Form.onSubmit` values. The described Switch form uses the public `FormFieldWrapper` to retain its inline label and help text while registering the checked value. Native submission support remains unchanged.
- Migrate all 18 demos in these five groups to public components; remove NumberInput stepper offsets so actions occupy their allocated slots. Preserve existing interaction contracts, including OTP focus, paste and input normalization.
- Extend the strict demo composition guard to 20 groups (89 demos), including protection against re-reading native FormData in migrated demos.

### Standalone composition — batch 5 (Slider, NumberRange, Rate, ColorPicker, DatePicker)

- Migrate all 20 demos in the five groups to public UI Kit components, without utility classes, native presentation wrappers or inline style overrides. The ColorPicker trigger remains the selected-color preview.
- Include slider thumb and color swatch borders in their declared dimensions, keep color controls within Radix's available width, and normalize picker typography. NumberRange stacks its fields in narrow containers so digits remain readable. DatePicker and RangePicker honor the available popup width and wrap month panels based on that space instead of the outer viewport breakpoint.
- Audit all 28 demo submission handlers across the catalogue. Convert the native Sheet and Popover forms to registered public Form fields, register the standalone Input validation field, and submit the validated SettingsSection values before asynchronous work. Keep the two intentionally value-free validation/live-state examples. Add a repository-wide submission source guard.
- Extend the strict composition scope to 25 complete groups (109 demos), plus the two individually corrected Sheet/Popover form demos. Select retains its current cmdk interaction engine and Button-backed option renderer for now; defer separating the option presentation until Command is migrated and both mounted interaction contracts can be verified.

### Standalone composition — batch 6 (Command, TimePicker, Cascader, TreeSelect, Mentions)

- Migrate the five groups to public components without demo presentation overrides. Command uses Card for the standalone surface; all search, controlled state and selection examples retain their local behaviour.
- Keep cmdk as the interaction engine, but render Command items and searchable Select options as lightweight option rows, independent of ButtonPrimitive. Semantic command foregrounds, shortcuts and disabled states remain supported. The option DOM is now cmdk's ordinary div rather than a native button; use onSelect and option roles instead of button-tag selectors. Select retains content-driven row padding and independently scrolling results.
- Normalize Cascader and TreeSelect trigger fonts and box sizing, constrain picker popups to available space, preserve TreeSelect's inherited direction through its portal, and normalize Mentions result leading.
- Increase the visibility of unselected Rate stars with the muted foreground token; preserve the existing selected fill and disabled state. Extend CSS fixtures to check empty-star contrast against background, card and popover surfaces in both themes.

### Standalone composition — batch 7 (Form, FormField, SettingsSection, Upload, Transfer)

- Migrate all 32 demos across the four catalogue groups (Form includes FormField and Wizard) to public UI components. Retain registered typed submission, extension fixtures, validation, local file selection and controlled/uncontrolled transfers. Replace raw disclosure, review and preview elements with public Collapsible, DescriptionList, Typography and Stack.
- Give managed horizontal form fields a dedicated label group and control/help/error column, with responsive stacking and preserved extension/ARIA ordering. Form.Actions supplies consistent wrapping action spacing. Keep the low-level FormItem API intact.
- Correct standalone SettingsSection heading typography and allow long footer labels to wrap. Normalize Upload sizing and text, support explicit keyboard semantics for custom Card triggers, and make Transfer panels border-box sized with readable count/empty-state geometry.
- Extend the strict demo guard to 34 groups and retain the repository-wide typed submission check. Add CSS geometry cases and mounted interaction regressions.

### Standalone composition — batch 8 (Dialog, Sheet, Popover, Tooltip, DropdownMenu)

- Qualify all 18 overlay demos with the pure component composition guard, including the previously migrated Sheet authoring and controlled Popover forms. Replace remaining utility layouts, native text/label wrappers and direct Lucide demo imports with public Stack, Typography and Icon. Preserve controlled state, typed form submissions and Radix overlay interactions.
- Reset native Dialog/Sheet title and description margins, give headerless Dialog titles component-owned visually-hidden styling, and wrap footer actions and long translated labels to the available overlay width without reducing ordinary button size presets.
- Clamp DropdownMenu to Radix collision-adjusted width, normalize direct menu icons and border-box row sizing, and ensure long menu and Popover text remains readable. Normalize overlay surface fonts for standalone consumers. Extend geometry fixtures to check actual title/description tags, long action labels, menu dimensions and reachable options. No new public API signatures.
- Expand the composition guard to 39 complete groups (180 distinct demos).

### Standalone composition — batch 9 (Callout, Banner, Toast, Badge, EmptyState, ErrorState, Progress, Spinner, Avatar, Separator)

- Migrate all 43 demos in these ten groups to public UI Kit composition, including controlled Slider width controls, accessible status labels, public List rows and Stack action groups. Keep every local interaction and the existing typed Form submission guard. Move Badge's intentional scoped-token customization to the written guide; the executable demo compares public size presets instead.
- Give Callout a bounded full-width layout; keep nested action rows and long translated labels within notices, empty/error states and toasts while respecting Button size and density. Make persistent toast queues vertically scrollable, normalize feedback font families, preserve circular progress and spinner geometry in flex layouts, and normalize Avatar sizing.
- Extend the strict composition guard to 49 groups (223 distinct demos). Add standalone geometry fixtures and update the responsive demo keyboard regression tests. No public API signatures change.

### Standalone composition — batch 10 (Accordion, Collapsible, Panel, Page, PageHeader, Sidebar, Breadcrumb, NavMenu, Tabs, Toolbar)

- Migrate 36 additional executable demos (59 groups, 259 distinct demos in scope). Use public Stack, Card, List, Select, Slider, Icon and Typography rather than native presentation wrappers and utility overrides. Preserve page selection, extension contributions, disclosure state, route simulation, and Toolbar formatting history.
- Add optional SidebarProvider `height` for bounded embedded shells and Typography.Text `italic`, `underline` and `align` for formatting previews. Existing consumers need not pass these properties. Record the exact API review fingerprint before changing the baseline.
- Correct PageHeader and Tabs query-root sizing, long disclosure/panel/header/toolbar action labels, standalone Accordion typography, logical NavMenu indentation, and Sidebar rail/gutter geometry, bounded content scrolling and brand containment. Keep Breadcrumb's accepted short-path behavior.

### Standalone composition — batch 11 (DataTable, List, Resizable, Pagination, Stepper, Calendar, DescriptionList, Kbd, Timeline, Tree)

- Migrate 57 additional demos (69 catalogue groups, 316 distinct demos in scope). Replace hand-built progress/status displays, native selection controls, presentation wrappers and utility-based workspace sizing with public components. Preserve typed Calendar form submission and DataTable extension fixtures.
- Approve the previously reviewed batch 10 optional APIs and regenerate the baseline. Propose optional `Stack.height`, `Kbd.keys` and `Kbd.wrap` for bounded layouts and explicit shortcuts without styling overrides. Preserve consumer style overrides and existing semantic Kbd children.
- Own Resizable group, panel and grip geometry in component CSS; allow Stack shrink on the block axis. Correct DataTable narrow loading tracks and cell box sizing, List action box sizing, vertical RTL Stepper connectors, Calendar heading/day track alignment, DescriptionList label sizing, and Tree text sizing.
- Extend standalone geometry coverage and the strict composition guard; keep Timeline's accepted grouped, alternate and virtual layout behaviour.

### Standalone composition — batch 12 (all ten Data Viz groups)

- Review all 70 Data Viz demos, replacing presentation wrappers, native checkbox/slider controls, styled KPI grids, private chart imports and hand-drawn icons with public UI Kit/Data Viz composition. Preserve existing data and chart options, state controls and semantic extension identities. The strict source guard now covers 386 distinct demos; Graph's five and the advanced Extension Host demo remain.
- Make Stat fill the available inline width, normalize icon box sizing and font family, and wrap long progress labels. Scope external pie/donut legend geometry to the actual chart viewport, including standalone usage. Below the structural 20rem threshold, place the non-interactive side legend beneath the plot. Keep the state marker square and long state messages scrollable.
- Emphasize expanded Accordion headings and add optional logical `chevronPosition` (default end); demonstrate start in multiple and RTL examples. Emphasize the actual Breadcrumb current page with semibold text. Use descriptive options and an accessible name for the PageHeader demo's compact action filter, without changing every header's alignment contract.
- Give the enabled Sidebar shortcut a focusable provider scope, ignore repeated or modified key events and editable fields, and clarify its focus requirement. The non-collapsible demo disables the shortcut; no global keyboard listener is introduced.
- Approve batch 11's reviewed APIs and update the baseline; record the Accordion addition separately for review. Extend the browser geometry and mounted interaction regressions. No package version or dependency changes.

### Standalone composition — batch 13 (DataTable, Progress, Pagination, Calendar, DescriptionList)

- Demonstrate declarative DataTable row actions consistently; align legacy Button menu actions at logical start, reserve more initial inline-action space and wrap actions instead of clipping them.
- Add optional linear Progress `valuePosition="end"` for compact rows and table cells; retain the existing above-track default and circular overlays.
- Unify Pagination and the DataTable footer. Add optional page-size selection, first/last navigation, compact presentation, page status, explicit server page count (including unknown totals), and empty controls. Public page numbers remain 1-based; TanStack state stays 0-based and owns page-size transitions.
- Stretch Agenda event activation targets across their row, align time columns and wrap translated titles. Strengthen DescriptionList zebra striping with a semantic surface blend.
- Record Batch 12's accepted Accordion API baseline. New optional Pagination and Progress properties require review before the next release.

### Standalone composition — batch 14 (Graph and Extension Host)

- Migrate the remaining five Graph demos and the host-maintainer Extension Host demo to supported package entrypoints and public UI Kit layout, text and actions. Keep the designated host bridge restricted to its own workshop. The graph theme preview owns its semantic surface, and the canvas examples use bounded Stack sizing instead of private workspace classes.
- Give GraphCanvas its own positioned and isolated surface for empty-state overlays; observe available GraphWorkspace width as well as viewport width for compact sheets. Keep desktop visibility state independent from sheet state and expose a local compact-width preview toggle.
- Normalize ExtensionSlot header/content spacing and long label/action containment while preserving Button size/density presets and semantic input associations. The demo sets required on the actual Input.
- Approve Batch 13's reviewed Pagination and Progress changes and update the API baseline. Extend strict source composition coverage to every catalogue entry, including all six remaining demos. No new public signatures or dependency/version changes. Workshop and distribution stylesheet qualification remains the next batch.

### Standalone composition — batch 14.1 (DataTable and Stat refinements)

- Ordinary DataTables no longer reserve an unused vertical scrollbar gutter; virtualized tables retain stable gutters. Inline row actions default to three visible resolved actions, then a menu for the remainder (configurable with `maxInlineActions`; zero means menu-only). Owner, legacy and contributed direct actions share the same ordering, disabled conditions and existing menu adaptation. Custom multi-action components count as one direct element. Initial column widths are bounded; manual resizing and wrap remain supported.
- Stat retains its existing status badge and trend placement. Use semantic text colors with a small foreground blend for chip contrast on tinted surfaces, retain fill colors for indicators, and normalize the default numeric scale to 20/24/28px with semibold weight and less compressed line spacing. Preserve bottom-aligned footers and reserve loading regions for configured status, trend, footer and sparkline.
- Add optional Stat `sparkline` (ordered numeric history using the existing Sparkline renderer) and `action` (visible native drill-down button and card activation, with independent nested controls). Demonstrate both in two new guarded Stat stories (394 total demos) and correct the contradictory dashboard warning/success accent. New optional APIs are recorded for review; no version or dependency changes.

### Standalone composition — batch 14.2 (Sparkline and Stat compact history)

- Sparkline accepts optional `connectMissing` (default false), matching the chart connection policy; preserve observed values, proportional spacing and leading/trailing missing observations. Add a compact `size="sm"` preset with a 20px default height, thinner line and smaller endpoint. Preserve standard defaults and explicit heights within size-specific bounds.
- Stat passes through the new options and supports `sparkline.placement="inline"` for a bounded compact indicator beside the main value, wrapping when needed. Existing full-width history, status badge, trend layout and footer remain supported. Loading reserves the same sparkline height. Extend existing pure-component demos and gap/layout regressions.
- Record the accepted Batch 14.1 API baseline and document the new optional APIs for review. No version or dependency changes.

### Standalone composition — batch 14.3 (Stat history layout)

- Align inline Stat sparklines to the logical end, retaining the value and trend as a readable group. Indicators wrap at narrow widths; the default embedded compact plot is 96px wide and 28px high, with the endpoint hidden unless requested. Standalone Sparkline sizing, missing-data policy and explicit overrides remain unchanged.
- Anchor below-placement histories at the bottom of the growing metric body, including leading-icon cards, so equal-height peers align above comparable footers. Keep status and trend semantics unchanged. Demonstrate connected gaps in the inline examples and preserve the full-width gap example.
- Accept the recorded Batch 14.2 API change and update the baseline. No new API signatures, dependencies or package versions.

### Standalone composition — batch 15 (stylesheet and release qualification)

- Disable automatic Tailwind discovery in both public UI stylesheets and the shared reference. Only owner implementation TS/TSX contributes utilities; demos, tests, stories, fixtures, docs and consumer sources are excluded. Both entrypoints now use the same layer precedence; only `styles.css` includes preflight. Internal utilities remain compiled, not a public utility-class contract.
- Storybook compiles the real public `components.css` entrypoint by default (set `UI_STORYBOOK_CSS=styles` to exercise the full stylesheet). Remove the special workshop utility source and redundant Kbd, Stepper and Calendar raw CSS imports. Retain source aliases, HMR and canonical demo/Docs metadata.
- Add `verify:css-isolation` to the installed verification gate. It checks the built assets and uses an isolated source copy with positive owner and negative demo/test/docs/consumer utility probes through the pinned CLI.
- Extend packed npm consumer acceptance to typecheck and build every canonical demo using installed archives in separate component-only and full-CSS builds. Add local `acceptance:ui:catalogue` for mounted Chromium smoke checks in both themes, with exact catalogue coverage and chart canvas readiness. Reuse the geometry browser transport; no new browser or Tailwind consumer dependencies.
- Keep browser checks local until the hosted browser environment is qualified. The installed catalogue build, mounted checks and downstream MCP acceptance must pass before a new release.

### Release qualification — batches 15.1–15.7

- Correct Upload custom-trigger type narrowing, preserve dropdown action names
  and typeahead, and test explicit Icon colour through Lucide's SVG stroke.
- Synchronize generated UI Kit prop inventory and CSS contracts, preserve the
  DataTable page-size styling tokens, and reconcile stale remote totals with
  loaded rows without losing explicit or unknown page-count semantics.
- Isolate Data Viz mounted tests with shared cleanup and a test-only resize
  observer; retain precision and drill-down regression coverage.
- Make DataTable menu start alignment cascade-safe, give NumberRange equal
  grid tracks, and measure actual editable space across Chromium CSSOM changes.
- Measure GraphWorkspace's initial dimensions before paint and coalesce
  observer-driven layout updates outside resize notification delivery; cancel
  pending callbacks on unmount. Keep the catalogue error gate strict.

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
