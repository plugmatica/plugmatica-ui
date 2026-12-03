# @plugmatica/semantic-contracts

Framework-independent semantic extension definitions for Plugmatica UI,
plugin tooling and SDK consumers. Provides identity derivation, identity brands,
standard surface definitions, contribution/target vocabulary, `PluginKey` and
extension wire-value arrays. Does not implement React contexts, networking,
plugin execution, compiler diagnostics or authorization.

## Installation

```bash
pnpm add @plugmatica/semantic-contracts@beta
```

The package is ESM and has no runtime or peer dependencies. The coordinated UI
release targets `0.1.2` under npm's `beta` tag without changing the protocol pin.
See npm for published availability. The public entry point is
`@plugmatica/semantic-contracts`; no deep source imports are supported.

```ts
import {
  derivePublicExtensionIdentity,
  staticExtensionIdentity,
} from "@plugmatica/semantic-contracts";

const identity = derivePublicExtensionIdentity({
  scope: "customer.detail.form",
  semantic: staticExtensionIdentity("email"),
});
// identity.key === "customer.detail.form.email"
```

The Core SDK compatibility surface re-exports these canonical definitions; do
not duplicate the unique-symbol brands or implement separate runtime identity
functions. Plugin authors should use the supported Plugin SDK authoring helpers.
Package versions and wire protocol versions are independent.

## Development and protocol ownership

The canonical Rust metadata belongs to the SDK. This package uses committed,
checksum-verified protocol inputs without a Rust compiler or SDK checkout.
From the workspace root:

```bash
pnpm --filter @plugmatica/semantic-contracts generate:protocol
pnpm --filter @plugmatica/semantic-contracts check:protocol
pnpm --filter @plugmatica/semantic-contracts test:protocol
pnpm --filter @plugmatica/semantic-contracts typecheck
pnpm --filter @plugmatica/semantic-contracts test
pnpm --filter @plugmatica/semantic-contracts build
```

Build, typecheck and test each explicitly generate the verified projection;
they do not rely on implicit package-manager pre-hooks. The generated
projection is ignored in Git. The [protocol contract guide](https://github.com/plugmatica/plugmatica-ui/blob/main/packages/semantic-contracts/contracts/README.md)
explains how to update the pin and separately verify its canonical Git origin.
The independent UI release checks the committed artifact, lock and projection;
it rejects unsupported provenance records and development overrides without
accessing the SDK repository.

## Licence

MIT; see [LICENSE](LICENSE).
