# UI Kit browser geometry verification

From the repository root, with the workspace dependencies installed:

```sh
pnpm --filter @plugmatica/ui-kit build
pnpm verify:geometry
```

The check reads the built `packages/ui-kit/dist/components.css` and `styles.css`.
It requires a recent Chromium or Google Chrome executable on `PATH` (or set
`CHROMIUM_PATH` to its full path). It does not download a browser, install any
new npm dependency, start a server, or open a listening debugging socket.
Normal runs retain the browser sandbox. The explicit
`UI_GEOMETRY_NO_SANDBOX=1` escape hatch is for restricted/root-only isolated
containers only; do not use it for normal development or CI.

The suite checks representative component DOM structures using real CSS
layout, not screenshots or jsdom. It tests light/dark, nested LTR/RTL,
180/320/640px containers, long translated labels, both published stylesheet
entrypoints (with and without Tailwind preflight), and optional toast elements.
Textarea fixtures execute the actual internal sizing helper (compiled with the
workspace TypeScript dependency) to verify growth, shrinking, scroll limits,
width changes, reset and counter placement. Dialog and Sheet fixtures check
close-button clearance at bounded surface widths; grouped Timeline fixtures
check logical heading containment and marker alignment. New fixtures exercise
horizontal standard/alternate, grouped and bounded virtual timelines; Kbd
semantic variants and List resets against ordinary unlayered prose CSS;
Calendar and Agenda typography with large host fonts; and the actual tab
scroll/overflow helpers in both directions. React event and mobile autofill
behaviour remain separate mounted/manual acceptance requirements.
Field fixtures mirror the actual label wrappers and hidden form inputs, and compare the first-line alignment before and after adding wrapped help, including ordinary unlayered host prose. Breadcrumb fixtures exercise explicit omission inside a start-aligned Stack at wide and narrow widths, real Home icon geometry and two-item paths in nested header rows (including growing and content-sized Stacks). Graph fixtures include its unchanged-copy source stylesheet and verify node typography, subtitle wrapping, accent framing and multiport minimum height.
Sidebar fixtures check viewport-top placement by default, explicit shared
Topbar and custom offsets, matching gap heights, header/footer containment,
and bounded embedded layouts. Both sides and desktop collapse modes are
covered.
Overlay fixtures exercise real native heading/description tags, hidden accessible Dialog titles without scanned utilities, long footer action labels at constrained widths, Radix collision-sized DropdownMenu/Popover/Tooltip surfaces, menu icons, and reachable final options.
Feedback fixtures check notice widths in start-aligned Stacks, long direct and nested actions, EmptyState/ErrorState text, persistent toast scrolling, spinner and circular Progress diameters, Badge/Avatar geometry and stretched separators.
Shell fixtures check PageHeader/Tabs query-root sizing, long disclosure and panel/toolbar actions, logical NavMenu indentation, fixed floating/inset rail gap widths, bounded embedded sidebar and public typography formatting.
Data and navigation fixtures check bounded split-panel geometry without utilities, logical vertical Stepper connectors, narrow DataTable loading tracks and scroll extents, List action boxes, Calendar heading/day tracks, DescriptionList label boxes, wrapped keycaps and Tree text containment.
Data Viz fixtures also load its unchanged-copy source stylesheet and verify Stat width in start-aligned Stacks, icon geometry, wrapped progress labels, collision-free pie/donut legend placement, and reachable long messages in bounded chart states. Accordion fixtures compare expanded and collapsed appearance and logical chevron placement; Breadcrumb fixtures compare current-page emphasis without changing vertical alignment. Sidebar fixtures verify the shortcut scope's focusability; the actual key event contract belongs to the mounted tests.
The assertions allow one CSS pixel for fractional layout rounding. Each case
fails on a measured geometry error; missing Chromium and missing builds also
fail. Run this locally after `pnpm verify` builds the packages, before merging
component layout changes and before approving a release. It is temporarily
separate from the automatic GitHub verification workflow because the hosted
browser transport has proved unreliable. Do not treat a missing browser or
failed layout assertion as a passing local check. Browser transport errors
report the process exit status and captured stderr for diagnosis. Mounted React contracts remain in the component Vitest tests: this
suite does not replace event, accessibility, portal, keyboard or visual review.
When changing component markup, update its matching geometry fixture as needed.
For mounted canonical demos, run the separate local `pnpm acceptance:ui:catalogue`
check after building; both checks use the same Chromium CDP transport. The
catalogue gate uses the packed npm artifacts, not representative HTML. See
[its scope and requirements](../catalogue/README.md).

`node scripts/geometry/verify.mjs --css-dir DIR` can verify alternate compiled
CSS outputs containing both stylesheet names; the ordinary check uses `dist`.
