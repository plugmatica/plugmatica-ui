import type { GraphNodePort } from "./GraphNodeShell";

/** Resolve an icon-only output action name once, including unlabeled flow ports. */
export function graphOutputActionName(
  port: GraphNodePort,
  override?: (port: GraphNodePort) => string,
): string {
  const choices = [override?.(port), port.ariaLabel, port.label, port.id];
  for (const choice of choices) {
    if (typeof choice === "string" && choice.trim()) return choice.trim();
  }
  return "Add connected node";
}
