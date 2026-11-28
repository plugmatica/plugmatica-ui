# Releasing Plugmatica UI

Plugmatica UI contains five independently versioned public npm packages. The
private root pnpm package is not published. Releases are owned by this repository
and use its [release workflow](.github/workflows/release.yml). Ordinary development
and pull request verification do not publish packages.

## Release contract

The initial release uses version `0.1.0` for each package and the npm `beta`
dist-tag. The dist-tag is not a SemVer prerelease suffix. The `latest` tag and
public peer dependency ranges are not changed by this release. Consumers should
pin the exact approved package versions.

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
```

The release gate verifies package builds, tests, public API and Storybook,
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
approval. Published versions cannot be overwritten.

## Registry acceptance

After publication, a separate read-only consumer check validates the published
versions, integrity, beta tags, provenance, signatures and consumer behaviour.
To repeat consumer acceptance from the matching source revision:

```sh
pnpm acceptance:ui:standalone
```

A release is accepted only after the registry checks and maintainer review pass.
