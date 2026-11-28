import * as React from "react";
import {
  ExtensionOwnerProvider,
  type SemanticExtensionScope,
} from "@plugmatica/ui-kit/semantic";

export function DataVizSemanticFrame({
  scope,
  payload,
  children,
}: {
  scope: SemanticExtensionScope;
  payload?: unknown;
  children: React.ReactNode;
}) {
  // Outside a compiled/explicit extension scope, preserve the component's
  // original DOM/layout exactly. Plugin-build injects a stable public identity
  // for plugin usage, while direct package consumers may intentionally render
  // an unkeyed visualization.
  if (!scope.enabled) return <>{children}</>;

  const before = scope.render("before", payload);
  const after = scope.render("after", payload);

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      <div
        data-slot="data-viz-semantic-surface"
        className="pm-data-viz-semantic-surface"
        {...scope.dataAttributes}
      >
        {before != null ? (
          <div
            data-slot="data-viz-extension-before"
            className="pm-data-viz-extension-region"
          >
            {before}
          </div>
        ) : null}
        {children}
        {after != null ? (
          <div
            data-slot="data-viz-extension-after"
            className="pm-data-viz-extension-region"
          >
            {after}
          </div>
        ) : null}
      </div>
    </ExtensionOwnerProvider>
  );
}
