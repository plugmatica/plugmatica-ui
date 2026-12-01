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
Normal local and CI runs retain the browser sandbox. The explicit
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
The assertions allow one CSS pixel for fractional layout rounding. Each case
fails on a measured geometry error; missing Chromium and missing builds also
fail. The verification workflow runs this after `pnpm verify` builds the
packages. Mounted React contracts remain in the component Vitest tests: this
suite does not replace event, accessibility, portal, keyboard or visual review.
When changing component markup, update its matching geometry fixture as needed.

`node scripts/geometry/verify.mjs --css-dir DIR` can verify alternate compiled
CSS outputs containing both stylesheet names; the ordinary check uses `dist`.
