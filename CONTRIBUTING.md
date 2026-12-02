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
