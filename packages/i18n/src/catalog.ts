import type { DeclaredMessageMap } from "./types";

/**
 * Build-time marker for dynamic message maps.
 *
 * Example:
 * const statuses = declareMessages({
 *   draft: "status.draft",
 *   active: "status.active",
 * });
 * t(statuses[status]);
 *
 * @param messages Mapping from application identifiers to translation keys.
 * @returns The same mapping, preserving its literal key/value types.
 */
export function declareMessages<const T extends DeclaredMessageMap>(
  messages: T,
): T {
  return messages;
}
