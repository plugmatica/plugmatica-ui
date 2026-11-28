# Public TypeScript API compatibility

`pnpm verify:public-api` compares the public source signature surface with the
committed `release/public-api-baseline.json`, using the entrypoints in
`release/ui-package-policy.json`. This includes the UI Kit host and semantic
entrypoints and the i18n core entrypoint. It follows the canonical semantic
contracts reexports, without accessing another checkout or generated protocol
source. The source fingerprints complement the publication export-map checks,
UI Kit API snapshot (also checked by its native contract tests) and actual declaration builds; they are not a semantic
type-compatibility proof for every possible TypeScript consumer.

Both additive and potentially breaking changes require review. The verifier
prints a change fingerprint and exact target package versions. If a change is
approved, record its `id`, `status: "approved"`, `fingerprint`, `targetVersions`,
`summary`, `releaseNote` and, for breaking changes, `migrationNotes` in
`release/api-change-approvals.json`. Only then run `pnpm api:baseline:update` and
review and commit the approval and baseline together. Ordinary verification
never changes the baseline. Missing or tampered baselines fail closed.
