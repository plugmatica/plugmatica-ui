# Pinned protocol artifact (schema 1)

The SDK repository owns the canonical Rust metadata at
`backend/rust/crates/plugin-manifest/protocol-metadata.json`. This directory
contains its committed, generated contract input for the UI libraries. Normal
UI generation uses these files without downloading or building SDK source.

`protocol-artifact.json` contains the full SDK source revision and provenance,
canonical metadata bytes, protocol versions, and semantic/Core projections with
SHA-256 digests. `protocol.lock.json` pins the artifact and metadata digests.
The pins provide integrity, not a signature or proof of origin by themselves.
The Node-only consumer verifies the schema and checksums before materializing
`src/generated/protocol.ts`. Do not hand-edit the generated projection.

## Updating the pin

1. Review and test the canonical Rust metadata and SDK producer in
   `plugmatica-sdk`. Commit the source and producer to the canonical SDK
   repository, making the approved revision reachable from Git.
2. From the SDK checkout, use its producer with a full commit revision and
   explicit output directory:

   ```bash
   revision=$(git rev-parse HEAD)
   output=$(mktemp -d)
   node backend/rust/scripts/export-protocol-artifact.mjs --backend-root backend/rust --source-revision "$revision" --out "$output"
   ```

3. Review the output diff against the current UI artifact and lock. For a
   provenance-only update, metadata, versions and both projection contents
   must be identical. A protocol content change needs a separate API and
   compatibility review. Copy both generated input files together into this
   directory and commit the reviewed pair.
4. Run UI generation, checks, tests and build. Independently reproduce both
   input files using the reviewed canonical SDK revision and its producer, and
   compare the exact bytes to the reviewed UI pair. Maintainers perform this
   cross-repository origin check before the first release of a pin and whenever
   either input changes. Record the reviewed source revision, artifact and lock
   digests and verification result with release approval. Run the appropriate
   SDK and downstream contract/API checks as well.

The UI release guard validates the committed artifact, lock and generated
projection locally (`pnpm verify:protocol --release`, after generation).
Release mode requires a Git-commit revision record and refuses archive-comment
provenance and development overrides. It does not fetch or execute SDK source.
A locally verified pin is not, by itself, proof of canonical SDK origin. The
separate maintainer review and reproduction requirement remains in force.

For local development only, `node scripts/protocol.mjs --dev --contracts
/absolute/stage` (from the semantic package directory) materializes an explicit
alternative input. Normal development and release builds use the committed pin.
Never commit the alternative path or silently fetch a mutable branch/tag.
