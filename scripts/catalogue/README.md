# Standalone mounted catalogue acceptance

The source composition guard and live-source Storybook remain useful development
checks. Neither proves that an external React application can use the same
examples from the published archives. The packed consumer now has a separate
catalogue acceptance lane using the canonical Storybook inventory (not a second
hand-maintained roster).

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm acceptance:ui:catalogue
```

The existing packed acceptance verifies the exact five archives and lockfile,
installed identities, native tests, TypeScript, ordinary application build,
security and licences. The additional catalogue lane copies only the demo
modules, the designated semantic host fixture and public providers into that
isolated npm consumer. Generated lazy imports use quoted, additionally escaped
JavaScript string literals for demo IDs, module paths and mode arguments; named
exports retain identifier validation. The source gate checks literal round trips
and coverage of the canonical imports. The consumer typechecks the actual public
imports and builds two separate Vite documents with no source aliases or
Tailwind compiler:

- `@plugmatica/ui-kit/components.css` (no preflight)
- `@plugmatica/ui-kit/styles.css` (with preflight)

Both documents also load the existing Graph/React Flow styles and Data Viz's
normal package stylesheet. The ordinary `acceptance:ui:packed` command performs
these catalogue builds as part of hosted release qualification, without a
browser. `acceptance:ui:catalogue` additionally mounts every example in both
modes and light/dark at a 960px viewport. Each run checks its ID, non-empty
render, actual preflight mode, exceptions, unhandled rejections and chart-host
canvas readiness. The exact roster is checked against the canonical inventory.
This is a mounted smoke test, not screenshot comparison, exhaustive keyboard,
pointer/drag, responsive, RTL or assistive-technology verification. Representative
geometry and mounted component tests remain required separately.

Requires a working Chromium/Chrome executable (or `CHROMIUM_PATH`). Uses private
CDP pipes, a disposable profile and an ephemeral loopback server serving only
built assets. External resources are blocked by the test document's CSP; demos
with external image examples exercise their fallback rather than network image
availability. There is no browser download, new browser dependency or listening
CDP socket. The explicit `UI_GEOMETRY_NO_SANDBOX=1` flag is for restricted,
isolated root-only environments, not normal development. Missing browser,
failed installation/build, incomplete coverage or a render exception fails
rather than silently skipping. For now this browser gate remains local, like
the geometry suite, because the hosted browser environment is not qualified.

By default the temporary consumer is deleted. To retain exact archives and
qualification evidence for downstream testing, use a new empty directory
outside the source tree:

```sh
RELEASE_CANDIDATE_DIR="$HOME/plugmatica-ui-local-candidate" pnpm acceptance:ui:catalogue
```

Run from a clean candidate revision. The candidate directory is never a request
to publish. Test downstream MCP with the retained archives only after the command
passes; use temporary local dependency pins/overrides and inspect the downstream
lockfile to prevent a registry fallback. See the repository release guide.
