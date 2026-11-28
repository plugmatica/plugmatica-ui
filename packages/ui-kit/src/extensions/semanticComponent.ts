import {
  standardExtensionSurfaces,
  type StandardExtensionSurfaceName,
} from "@plugmatica/semantic-contracts";

import {
  readCompiledExtensionMetadata,
  type CompiledExtensionCarrier,
  type CompiledExtensionMetadata,
} from "./compiledMetadata";
import type { SemanticExtensionProps } from "./types";

/** @internal */
export type SemanticComponentRuntime = {
  metadata: CompiledExtensionMetadata | null;
  extensionKey: string | null;
  instanceKey?: string;
  extensionContext?: unknown;
};

/** Consume compiler-private metadata for one always-public semantic component. */
export function resolveSemanticComponentRuntime(
  props: SemanticExtensionProps & CompiledExtensionCarrier,
  expectedSurface: StandardExtensionSurfaceName,
): SemanticComponentRuntime {
  const metadata = readCompiledExtensionMetadata(props, expectedSurface);
  if (metadata) {
    const expectedContract =
      standardExtensionSurfaces[expectedSurface].contract;
    if (
      metadata.contract.id !== expectedContract.id ||
      metadata.contract.version !== expectedContract.version
    ) {
      throw new Error(
        `Compiled Plugmatica metadata for '${metadata.key}' uses contract ` +
          `'${metadata.contract.id}@${metadata.contract.version}', but standard ` +
          `surface '${expectedSurface}' requires ` +
          `'${expectedContract.id}@${expectedContract.version}'.`,
      );
    }
  }
  return {
    metadata,
    extensionKey: metadata?.key ?? props.extension ?? null,
    ...(props.instanceKey ? { instanceKey: props.instanceKey } : {}),
    ...(props.extensionContext !== undefined
      ? { extensionContext: props.extensionContext }
      : {}),
  };
}
