# Releasing Plugmatica UI

Plugmatica UI contains five independently versioned public npm packages. The
private root pnpm package is not published. Releases are owned by this repository
and use its [release workflow](.github/workflows/release.yml). Ordinary development
and pull request verification do not publish packages.

## Release contract

The coordinated release targets version `0.1.1` for all five public packages
and the npm `beta` dist-tag. The private workspace remains at `0.0.0`. Data Viz
and Semantic Contracts have no direct implementation changes in this release;
they are included because the existing candidate and publication workflow
qualifies all five packages together. The protocol artifact and source revision
are unchanged. The dist-tag is not a SemVer prerelease suffix. The workflow
never explicitly promotes a beta to `latest`, but npm may also assign `latest`
when a package is first created. UI Kit now requires i18n `^0.1.1` for Tabs
overflow labels; all other public dependency ranges are unchanged. Consumers
should pin the exact approved package versions.

Packages are published in dependency order:

1. `@plugmatica/semantic-contracts`
2. `@plugmatica/i18n`
3. `@plugmatica/ui-kit`
4. `@plugmatica/data-viz`
5. `@plugmatica/graph`

## Verification

Using the pinned toolchain, from a clean Git checkout:

```sh
pnpm install --frozen-lockfile
pnpm release:check
pnpm verify:geometry
```

The browser geometry check must pass locally on the same release revision
before maintainer approval. It is intentionally separate from the hosted CI
release job until its browser environment is qualified. See
[geometry verification](scripts/geometry/README.md).

The automated release gate verifies package builds, tests, public API and Storybook,
committed protocol integrity and projection consistency, production dependency
security and licences, and installation of the packed packages in an isolated
consumer. CI also scans
Git history for secrets. The licence policy is defined in
[`release/dependency-licence-policy.json`](release/dependency-licence-policy.json).
A source-only check or an unexecuted required gate does not constitute release
acceptance. Consumer installations and default acceptance archives are temporary
and are removed after verification, including on failure. The release workflow
explicitly retains the tested candidate and required reports outside the source
tree for publication and approval.

The release uses the committed protocol artifact and lock; it does not fetch,
build or execute SDK source. Release mode still requires a Git-commit source
revision record and rejects development inputs. This establishes integrity and
consistency, not independent proof of SDK origin. Maintainers must separately
review the canonical SDK revision and reproduce both artifact files before the
first release of a pin or any change to that pin. See the
[protocol contract guide](packages/semantic-contracts/contracts/README.md).

Only the exact tested npm archives may be published. The release workflow
verifies their source revision and SHA-512 integrity and publishes with npm
provenance, without rebuilding the archives. Publication requires maintainer
approval. Published versions cannot be overwritten. The publication job checks
all version collisions before any write, then publishes the archives in dependency
order. A successful `npm publish` proceeds directly to the next package; there
is no registry polling between writes. Failed writes are never automatically
retried.

## Registry acceptance

After publication, a separate read-only consumer check validates the published
versions, integrity, beta tags, provenance, signatures and consumer behaviour.
It allows one five-minute window for the whole release's registry metadata to
become visible. Pending metadata and transient read failures are retried;
a conflicting checksum, invalid response or permanent registry error fails
closed. It then installs the exact versions from npm and verifies their lockfile,
signatures and consumer behaviour.

If publication fails partway through, inspect the registry and the retained
candidate manifest. Once already-published versions have matching SHA-512
integrity and beta tags, rerun only the failed jobs of the **same** workflow run.
The publication preflight skips matching versions on a rerun and refuses a
collision. The original candidate must remain available and unchanged. A failed
registry-acceptance job can be rerun without publishing again. Reruns use the
original source commit; fixes merged later apply only to new workflow runs.
Never start a new build to resume a partially published version.

To repeat consumer acceptance from the matching source revision:

```sh
pnpm acceptance:ui:standalone
```

A release is accepted only after the registry checks and maintainer review pass.
