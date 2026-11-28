import * as React from "react";

import type { CompiledExtensionMetadata } from "./compiledMetadata";

type SemanticChildProps = {
  instanceKey?: string;
  extension?: string;
  __pmExtension?: CompiledExtensionMetadata;
};

/** Stable ordered-collection anchor for a direct semantic owner child. */
export function semanticChildAnchor(
  child: React.ReactNode,
  index: number,
): string {
  if (React.isValidElement<SemanticChildProps>(child)) {
    const instanceKey = child.props.instanceKey?.trim();
    if (instanceKey) return instanceKey;
    const compiledKey = child.props.__pmExtension?.key?.trim();
    if (compiledKey) return compiledKey;
    const explicitKey = child.props.extension?.trim();
    if (explicitKey) return explicitKey;
    if (child.key != null) return String(child.key);
  }
  return `owner.${index + 1}`;
}
