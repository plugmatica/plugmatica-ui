# Releasing Plugmatica UI

Plugmatica UI contains five independently versioned public npm packages. The
private root pnpm package is not published. Releases are owned by this repository
and use its [release workflow](.github/workflows/release.yml). Ordinary development
and pull request verification do not publish packages.

## Release contract

The coordinated release targets version `0.1.2` for all five public packages
and the npm `beta` dist-tag. The private workspace remains at `0.0.0`. This
release completes the standalone component and demo migration, including UI
Kit, Data Viz and Graph corrections. Semantic Contracts and i18n participate
in the coordinated release; the protocol artifact and source revision are
unchanged. The dist-tag is not a SemVer prerelease suffix. The workflow never
explicitly promotes a beta to `latest`, but npm may also assign `latest` when
a package is first created. Public dependency and peer ranges are unchanged.
Consumers should pin the exact approved package versions.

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
pnpm acceptance:ui:catalogue
```

Both browser checks must pass locally on the same release revision before
maintainer approval. They are intentionally separate from the hosted CI
release job until its browser environment is qualified. Geometry exercises
representative DOM fixtures; catalogue acceptance mounts every canonical React
demo from the independently installed archives with both public stylesheets
and light/dark themes. Neither replaces manual visual/keyboard acceptance.
See [geometry verification](scripts/geometry/README.md) and
[catalogue verification](scripts/catalogue/README.md).

The automated release gate verifies package builds, tests, public API and Storybook,
committed protocol integrity and projection consistency, the pinned Tailwind
CLI's source-isolation probes, production dependency security and licences, and
installation of the packed packages in an isolated consumer. Packed acceptance
also typechecks and builds the entire canonical catalogue in two independent
stylesheets, without workspace aliases or a consumer Tailwind compiler. CI also scans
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

## Local candidate handoff (no publication)

For MCP and other downstream application testing, build and qualify a clean
candidate revision, retaining its exact archives outside this repository:

```sh
pnpm build
RELEASE_CANDIDATE_DIR="$HOME/plugmatica-ui-local-candidate" pnpm acceptance:ui:catalogue
```

Use a new empty output directory on each attempt. Only use archives whose
consumer qualification succeeds; the directory retains the SHA-512 candidate
manifest, five npm tarballs and the installed/build/browser evidence. Install
these exact local archives in the downstream application's test branch, with
local overrides for transitive Plugmatica dependencies if needed. Confirm the
lockfile resolves those archives, not the already published versions. Do not
publish a local test candidate or commit local file paths into the application's
normal release manifests. Version changes and npm publication are separate
approved steps. The `0.1.2` manifests identify the coordinated candidate;
npm versions already published cannot be overwritten.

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
