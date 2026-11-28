import * as React from "react";

/** Empty extension slots must not create visual regions or button labels. */
export function hasRenderableNode(node: React.ReactNode): boolean {
  if (node == null || typeof node === "boolean" || node === "") return false;
  if (Array.isArray(node)) return node.some(hasRenderableNode);
  if (
    React.isValidElement<{ children?: React.ReactNode }>(node) &&
    node.type === React.Fragment
  ) {
    return hasRenderableNode(node.props.children);
  }
  return true;
}

/** Preserve a single child's identity (especially for polymorphic controls). */
export function composeContent(...nodes: React.ReactNode[]): React.ReactNode {
  const content = nodes.filter(hasRenderableNode);
  if (content.length === 0) return undefined;
  if (content.length === 1) return content[0];
  return (
    <>
      {content.map((node, index) => (
        <React.Fragment key={index}>{node}</React.Fragment>
      ))}
    </>
  );
}
