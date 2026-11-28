# Data Viz verification ownership

Data Viz owns its engine/source boundary, native component tests, declarations,
CSS exports, publication file list, licence notices and lazy engine chunks.
These checks run without a platform, SDK or plugin checkout. They are test
infrastructure, excluded from the npm package.

From the UI workspace root:

```bash
pnpm --filter @plugmatica/data-viz verify:package:source
pnpm --filter @plugmatica/data-viz verify
```

- `verify:package:source` scans the actual package source. ECharts imports
  must stay within `src/internal/engine.ts`, using modular entrypoints.
  It is a literal import scanner, not an authoritative AST/security sandbox.
- The workspace `pnpm verify:source` runs the dependency-free Node regressions
  for the source policy. They are not registered again in package Vitest.
- `verify` runs typecheck, component guide/demo audit, native tests, build and
  `verify:package`. The latter checks the source policy and three installed
  built-package cases for lazy engine isolation, public declarations and
  publication contents. `verify:package` alone requires a prior build.

## Downstream integration

The UI repository does not own application or plugin layouts. Platform and
plugin maintainers must verify their actual consumers, including declarations
of Data Viz dependencies, obsolete UI Kit chart imports, direct renderer and
private subpath imports, and remote bundle isolation. These checks must run in
the downstream owners' own repositories. Do not interpret the UI source or
built-package checks as a downstream integration pass. The former integrated
and portable OSS layout-specific dispatchers are not part of this repository.

## Standalone and host acceptance

The [registry consumer fixture](../../../ui-kit/scripts/release/standalone-fixture/README.md)
checks real published packages with TypeScript, Vitest and a Vite production
build. Real canvas pixels, physical pointer events, layout, animation and
engine resource cleanup beyond the native tests require browser/visual review.
Host/federation acceptance remains the responsibility of downstream owners.
