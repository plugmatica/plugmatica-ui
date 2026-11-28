import * as React from "react";

import { cn } from "../foundations/lib/cn";
import { composeContent, hasRenderableNode } from "../foundations/lib/content";
import type { SemanticExtensionScope } from "./useSemanticExtension";

export function extensionRegionDataAttributes(
  scope: SemanticExtensionScope,
  point: string,
  empty = false,
): Record<string, string | undefined> {
  const definition = scope.point(point);
  return {
    "data-pm-extension-point": point,
    "data-pm-extension-point-surface": scope.surface,
    "data-pm-extension-point-key": scope.surfaceKey ?? undefined,
    "data-pm-extension-point-instance-key": scope.instanceKey,
    "data-pm-extension-point-component": scope.component,
    "data-pm-extension-point-label": definition?.label ?? point,
    "data-pm-extension-point-description": definition?.description,
    "data-pm-extension-point-group": definition?.group,
    "data-pm-extension-point-importance": definition?.importance,
    "data-pm-extension-point-multiple": definition
      ? String(definition.multiple)
      : undefined,
    "data-pm-extension-point-empty": empty ? "true" : "false",
  };
}

export function resolveExtensionRegionContent<TPayload = unknown>(
  scope: SemanticExtensionScope,
  point: string,
  payload?: TPayload,
  children?: React.ReactNode,
): React.ReactNode {
  return composeContent(children, scope.render(point, payload));
}

/** Render already-resolved region content without resolving contributions twice. */
export function ResolvedExtensionRegion({
  scope,
  point,
  className,
  content,
  as: Component = "div",
}: {
  scope: SemanticExtensionScope;
  point: string;
  className?: string;
  content?: React.ReactNode;
  as?: React.ElementType;
}) {
  if (!hasRenderableNode(content)) return null;
  return (
    <Component
      className={cn("pm-extension-region", className)}
      {...extensionRegionDataAttributes(scope, point)}
    >
      {content}
    </Component>
  );
}

/**
 * Render one standard extension region only when it has real owner or
 * contributed content. Extension contracts describe empty points without
 * forcing placeholder elements into application layout; devtools synthesizes
 * inspection geometry for contract-only points.
 */
export function ExtensionRegion<TPayload = unknown>({
  scope,
  point,
  payload,
  className,
  children,
  as,
}: {
  scope: SemanticExtensionScope;
  point: string;
  payload?: TPayload;
  className?: string;
  children?: React.ReactNode;
  as?: React.ElementType;
}) {
  return (
    <ResolvedExtensionRegion
      scope={scope}
      point={point}
      className={className}
      content={resolveExtensionRegionContent(scope, point, payload, children)}
      as={as}
    />
  );
}
