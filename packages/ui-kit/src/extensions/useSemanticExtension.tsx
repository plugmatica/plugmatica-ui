import type { StandardExtensionSurfaceName } from "@plugmatica/semantic-contracts";
import * as React from "react";

import {
  useExtensionOperation,
  type ExtensionOperationRunner,
} from "./useExtensionOperation";
import {
  useExtensionSurface,
  type ExtensionSurfaceScope,
} from "./useExtensionSurface";

export type SemanticExtensionScope = ExtensionSurfaceScope & {
  runOperation: ExtensionOperationRunner;
};

/** Internal facade used by standard semantic components. */
export function useSemanticExtension(options: {
  surface: StandardExtensionSurfaceName;
  extensionKey?: string | null;
  component?: string;
  instanceKey?: string;
  extensionContext?: unknown;
  metadata?: Record<string, unknown>;
  operations?: readonly string[];
}): SemanticExtensionScope {
  const surfaceScope = useExtensionSurface(options);
  const runOperation = useExtensionOperation(surfaceScope);
  return React.useMemo(
    () => ({ ...surfaceScope, runOperation }),
    [runOperation, surfaceScope],
  );
}
