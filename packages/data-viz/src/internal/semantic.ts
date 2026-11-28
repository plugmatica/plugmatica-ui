import {
  resolveSemanticComponentRuntime,
  useSemanticExtension,
  type CompiledExtensionCarrier,
  type SemanticExtensionProps,
} from "@plugmatica/ui-kit/semantic";

export type DataVizSemanticSurface = "chart" | "metric";

export function useDataVizSemanticSurface(
  props: SemanticExtensionProps,
  surface: DataVizSemanticSurface,
  component: string,
) {
  const runtime = resolveSemanticComponentRuntime(
    props as SemanticExtensionProps & CompiledExtensionCarrier,
    surface,
  );
  return useSemanticExtension({
    surface,
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component,
  });
}
