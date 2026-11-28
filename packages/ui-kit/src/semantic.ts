/**
 * First-party semantic bridge for Plugmatica-owned companion packages.
 *
 * This is not plugin-author API. Companion packages such as @plugmatica/data-viz
 * use it to participate in the same compiler/runtime semantic surface lifecycle
 * as components implemented directly inside @plugmatica/ui-kit.
 */
export { useSemanticExtension } from "./extensions/useSemanticExtension";
export type { SemanticExtensionScope } from "./extensions/useSemanticExtension";
export { ExtensionOwnerProvider } from "./extensions/namespace";
export { resolveSemanticComponentRuntime } from "./extensions/semanticComponent";
export type { CompiledExtensionCarrier } from "./extensions/compiledMetadata";
export type { SemanticExtensionProps } from "./extensions/types";
