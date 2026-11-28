/**
 * Compiler-private runtime metadata injected by @plugmatica/plugin-build.
 *
 * This module is intentionally not re-exported from the UI-kit public barrel.
 * Plugin authors use semantic props plus the public `extension` override;
 * compiler/runtime protocol metadata is not part of the normal author API.
 */
export type CompiledExtensionMetadata = {
  key: string;
  surface: string;
  /** Canonical reusable contract selected by the compiler for this surface family. */
  contract: { id: string; version: string };
  scope: string | null;
  operation?: string;
  point?: string;
};

export type CompiledExtensionCarrier = {
  __pmExtension?: CompiledExtensionMetadata;
};

export function readCompiledExtensionMetadata(
  props: unknown,
  expectedSurface?: string,
): CompiledExtensionMetadata | null {
  if (!props || typeof props !== "object") return null;
  const metadata = (props as CompiledExtensionCarrier).__pmExtension ?? null;
  if (metadata && expectedSurface && metadata.surface !== expectedSurface) {
    throw new Error(
      `Compiled Plugmatica metadata expected surface '${expectedSurface}' but received '${metadata.surface}' for '${metadata.key}'.`,
    );
  }
  return metadata;
}

/**
 * Read and remove the private carrier from a local rest-props object before it
 * can be spread onto a DOM/control primitive.
 */
export function consumeCompiledExtensionMetadata(
  props: Record<string, unknown>,
  expectedSurface?: string,
): CompiledExtensionMetadata | null {
  const metadata = readCompiledExtensionMetadata(props, expectedSurface);
  if (Object.prototype.hasOwnProperty.call(props, "__pmExtension")) {
    delete (props as CompiledExtensionCarrier).__pmExtension;
  }
  return metadata;
}
