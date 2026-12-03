# Contributing to Plugmatica UI

Contributions to components, documentation, translations, examples and tests are
welcome. Discuss substantial changes in a GitHub issue before implementation.
Do not include proprietary application code, private logs or credentials in an
issue, example, test fixture or pull request.

## Development

Follow the Node/pnpm requirements in [README.md](README.md). Install with
`pnpm install --frozen-lockfile` and build with `pnpm build`. Use `pnpm storybook`
to develop component visuals. Edit the package source and co-located guides and
demos, not generated Storybook files or built `dist` files.

- Preserve package export boundaries and shared React, React Hook Form, i18n and
  React Flow dependency identities. Keep implementation-only renderer details
  private to their owning library.
- Add or update tests for changed behaviour. Public component changes should
  also update their co-located `index.md` and a representative demo.
- Keep accessible names, keyboard/focus behaviour, theme tokens and locale
  handling intact. Exercise relevant states, including light/dark themes.
- Review API compatibility and update the generated UI Kit API inventory using
  `pnpm --filter @plugmatica/ui-kit api:update` only for intended changes.
- Do not hand-edit the semantic protocol pin; follow its
  [contract update guide](packages/semantic-contracts/contracts/README.md).
- Update the lockfile only for intentional dependency changes. Preserve licence
  and attribution notices. Ensure contributions can be distributed under MIT.

## Repository formatting

Use the pinned, one-off Prettier invocation from the workspace root. It covers
supported authored source, configuration and documentation files without
adding a production or development dependency:

```sh
pnpm dlx prettier@3.6.2 --write . --ignore-unknown --ignore-path .gitignore --ignore-path .prettierignore --embedded-language-formatting off
```

The ignore lists protect dependency/build output, generated inventories, the
lockfile, byte-addressed protocol inputs, reviewed governance records and legal
notices. Keep formatting changes separate from functional changes for review.
Re-run source, design and public API verification after formatting; reconcile
only verified formatting-related locations or generated inventory differences.
Never regenerate a compatibility or style baseline merely to clear a failure.

## Canonical component demos

Demonstrate the component's public contract rather than repairing it in the
example. Compose components from `@plugmatica/ui-kit` (Stack, Grid, Container,
Card, Typography, etc.). Do not use native presentation/layout wrappers,
utility classes, private `pm-*` classes, internal styling data attributes, or
inline styles. Use public semantic components and their supported HTML
attributes for structure and accessibility. The explicit native anchor child
of `Button asChild` is allowed only in the named link demonstrations; it is
required by that API for navigation semantics, not used for styling. A dedicated
extension runtime fixture is allowed in the semantic Button, Wizard and SettingsSection examples. Document
intentional consumer token customisation separately from canonical demos.

`scripts/vitest/demo-composition.test.mjs` enforces this policy for the complete
Storybook catalogue: UI Kit, Data Viz and Graph. It compares its guarded source
files against the generated catalogue's inventory, so new demos cannot silently
escape coverage. Graph and Data Viz use their respective public package roots
and UI Kit for ordinary layout and controls. The designated Extension Host
workshop alone may import its documented host-only presentation primitives;
ordinary plugin examples must not import the host bridge. Date arithmetic,
type-only contract dependencies and the named semantic runtime fixtures are
allowed. The Graph theme demonstration uses the documented data-theme scope.

Register Form fields and consume the validated `onSubmit` values rather than
re-reading native FormData. `scripts/vitest/demo-form-submission.test.mjs`
checks submission handlers across the entire demo catalogue. A value-free
handler is reserved for explicitly documented validation-only or live-state examples.

The consumer's `className` and `style` APIs remain supported. Both public stylesheets disable automatic Tailwind discovery and scan only
owner implementation files. Canonical demos, docs, tests and consumer files
are never utility sources. The installed `verify:css-isolation` gate exercises
positive owner and negative non-owner probes. Storybook uses the component-only
public entrypoint by default; use `UI_STORYBOOK_CSS=styles pnpm storybook` for
the full stylesheet. The source composition gate is not a mounted-browser test.

## Before opening a pull request

Run the relevant package tests or typechecks while developing. Run the source
lane without installing dependencies using `node --run verify:source` when
needed; it does not replace installed verification. From a frozen installation,
run the following before submitting a pull request:

```bash
pnpm verify
pnpm verify:geometry
pnpm storybook:verify
pnpm security:check
```

Run [browser geometry verification](scripts/geometry/README.md) locally with a
working Chromium/Chrome installation. This browser-specific gate is separate
from automatic GitHub verification; report any failure rather than bypassing it.

For release qualification also run `pnpm acceptance:ui:catalogue` after the
package build. This is the independent packed-consumer mount check, not the
live-source Storybook. Both stylesheet modes and both themes are required.
See [RELEASING.md](RELEASING.md) for local candidate handoff and release gates.

Describe the problem, intended public API changes, tests actually run and any
remaining coverage limits. Include visual examples for relevant changes. A
source-only test is not proof of an installed build. CI also scans reachable
Git history with Gitleaks. Unknown or unapproved production licences and reported
production advisories fail verification; discuss licence policy changes and
attribution with maintainers instead of bypassing checks. The packed and registry
consumer modes are release checks, not a requirement to publish on every pull
request. All checks run from this repository independently.

Use the [security policy](SECURITY.md) for vulnerabilities and follow the
[code of conduct](CODE_OF_CONDUCT.md) in all project interactions.
