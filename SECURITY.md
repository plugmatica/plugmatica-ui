# Security policy

## Supported versions

Plugmatica UI is in its initial beta release line. Security fixes will target
maintained released versions; use the newest compatible approved release.
Beta status does not imply a security support SLA or production certification.

## Reporting a vulnerability

Please report vulnerabilities privately using GitHub's **Report a vulnerability**
feature on the repository Security tab. Include the affected package/version,
impact, steps to reproduce and a safe minimal example. Avoid including live
credentials, sensitive customer data or exploit details in public issues.

If private vulnerability reporting is unavailable, ask maintainers for a
private reporting channel without disclosing the vulnerability publicly.
Maintainers should enable private vulnerability reporting before public launch.

## Handling credentials

Never commit passwords, personal access tokens, npm credentials, private keys
or production configuration. Use local environment configuration and approved
secret stores. If a credential is exposed, revoke or rotate it immediately;
removing it from Git history is not sufficient. Maintainers review dependency
advisories, release provenance and reports before publishing fixes.

## Release controls

Ordinary CI checks reachable Git history with a digest-pinned Gitleaks image,
production dependency advisories and the conservative policy in
`release/dependency-licence-policy.json`. The release lane repeats these checks
and validates the actual isolated consumer dependency graph. The policy checks
declared licence metadata; maintainers must still review attribution, copied or
bundled third-party material and any licence exception. A scanner or registry
failure is not a pass. Never suppress a finding simply to unblock publication.

Publication is manual and protected; build/test jobs have no npm write
credential or OIDC permission. The publishing job uses only reviewed archives
from the candidate job. See [RELEASING.md](RELEASING.md).
