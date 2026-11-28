import type { OrderedExtensionItem, OrderedOwnerItem } from "./types";

export type MergedOrderedItem<TValue> = {
  key: string;
  order: number;
  priority: number;
  source: "owner" | "extension";
  value: TValue;
};

export type OrderedCollectionErrorCode =
  | "duplicate_owner_key"
  | "duplicate_extension_key"
  | "owner_extension_key_conflict"
  | "invalid_placement"
  | "missing_anchor"
  | "placement_cycle";

export class OrderedCollectionError extends Error {
  readonly code: OrderedCollectionErrorCode;
  readonly itemKey?: string;
  readonly anchorKey?: string;
  readonly cycle?: readonly string[];

  constructor(
    code: OrderedCollectionErrorCode,
    message: string,
    details: {
      itemKey?: string;
      anchorKey?: string;
      cycle?: readonly string[];
    } = {},
  ) {
    super(message);
    this.name = "OrderedCollectionError";
    this.code = code;
    this.itemKey = details.itemKey;
    this.anchorKey = details.anchorKey;
    this.cycle = details.cycle;
  }
}

/**
 * Canonical deterministic ordered-collection engine.
 *
 * Owner and extension items first receive a stable base order. Explicit
 * before/after placement is then applied as an insertion relationship. Items
 * targeting another contributed item are processed after that anchor, and
 * multiple contributors around the same anchor retain deterministic
 * order/priority/key tie-breaking. Missing anchors and placement cycles are
 * hard errors and never silently degrade to ordinary ordering.
 */
export function mergeOrderedItems<TValue>(
  owner: readonly OrderedOwnerItem<TValue>[],
  extensions: readonly OrderedExtensionItem<TValue>[],
): MergedOrderedItem<TValue>[] {
  assertUniqueKeys(owner, "owner");
  assertUniqueKeys(extensions, "extension");

  const ownerKeys = new Set(owner.map((item) => item.key));
  for (const item of extensions) {
    if (ownerKeys.has(item.key)) {
      throw new OrderedCollectionError(
        "owner_extension_key_conflict",
        `Extension item '${item.key}' conflicts with an owner item key. Use a distinct contribution key and placement.before/after.`,
        { itemKey: item.key },
      );
    }
  }

  const compare = (
    left: { key: string; order: number; priority?: number },
    right: { key: string; order: number; priority?: number },
  ) =>
    left.order - right.order ||
    (right.priority ?? 0) - (left.priority ?? 0) ||
    left.key.localeCompare(right.key);

  const result: MergedOrderedItem<TValue>[] = [
    ...owner.map((item) => ({
      key: item.key,
      order: item.order,
      priority: item.priority ?? 0,
      source: "owner" as const,
      value: item.value,
    })),
    ...extensions.map((item) => ({
      key: item.key,
      order: item.order,
      priority: item.priority ?? 0,
      source: "extension" as const,
      value: item.value,
    })),
  ].sort(compare);

  const allKeys = new Set(result.map((item) => item.key));
  const extensionByKey = new Map(extensions.map((item) => [item.key, item]));
  const placed = extensions.filter(
    (item) => item.placement?.before?.trim() || item.placement?.after?.trim(),
  );

  for (const item of placed) {
    const before = item.placement?.before?.trim();
    const after = item.placement?.after?.trim();
    if (before && after) {
      throw new OrderedCollectionError(
        "invalid_placement",
        `Extension item '${item.key}' cannot declare both placement.before and placement.after.`,
        { itemKey: item.key },
      );
    }
    const anchor = before ?? after;
    if (!anchor || !allKeys.has(anchor)) {
      throw new OrderedCollectionError(
        "missing_anchor",
        `Extension item '${item.key}' references missing placement anchor '${anchor ?? ""}'.`,
        { itemKey: item.key, anchorKey: anchor },
      );
    }
    if (anchor === item.key) {
      throw new OrderedCollectionError(
        "placement_cycle",
        `Extension item '${item.key}' cannot be placed relative to itself.`,
        { itemKey: item.key, anchorKey: anchor, cycle: [item.key, item.key] },
      );
    }
  }

  const orderedPlacements = orderPlacements(placed, extensionByKey, compare);
  const afterTails = new Map<string, string>();

  for (const item of orderedPlacements) {
    const before = item.placement?.before?.trim();
    const after = item.placement?.after?.trim();
    const anchor = before ?? after!;
    const currentIndex = result.findIndex(
      (candidate) =>
        candidate.source === "extension" && candidate.key === item.key,
    );
    if (currentIndex < 0) continue;

    const [current] = result.splice(currentIndex, 1);
    const effectiveAnchor = after ? (afterTails.get(anchor) ?? anchor) : anchor;
    const anchorIndex = result.findIndex(
      (candidate) => candidate.key === effectiveAnchor,
    );
    if (anchorIndex < 0) {
      // All anchors were validated before mutation; reaching this branch means
      // the ordering implementation itself is inconsistent.
      throw new OrderedCollectionError(
        "missing_anchor",
        `Extension item '${item.key}' could not resolve placement anchor '${anchor}' while applying placement.`,
        { itemKey: item.key, anchorKey: anchor },
      );
    }

    result.splice(before ? anchorIndex : anchorIndex + 1, 0, current);
    if (after) afterTails.set(anchor, item.key);
  }

  return result;
}

function orderPlacements<TValue>(
  placed: readonly OrderedExtensionItem<TValue>[],
  extensionByKey: ReadonlyMap<string, OrderedExtensionItem<TValue>>,
  compare: (
    left: { key: string; order: number; priority?: number },
    right: { key: string; order: number; priority?: number },
  ) => number,
): OrderedExtensionItem<TValue>[] {
  const placedKeys = new Set(placed.map((item) => item.key));
  const outgoing = new Map<string, Set<string>>();
  const indegree = new Map<string, number>();
  for (const item of placed) {
    outgoing.set(item.key, new Set());
    indegree.set(item.key, 0);
  }

  // A contributed placement anchor must be positioned before dependants are
  // inserted around it. This also gives us an explicit cycle graph.
  for (const item of placed) {
    const anchor =
      item.placement?.before?.trim() ?? item.placement?.after?.trim();
    if (!anchor || !placedKeys.has(anchor)) continue;
    const edges = outgoing.get(anchor)!;
    if (edges.add(item.key)) {
      indegree.set(item.key, (indegree.get(item.key) ?? 0) + 1);
    }
  }

  const ready = placed
    .filter((item) => indegree.get(item.key) === 0)
    .sort(compare);
  const result: OrderedExtensionItem<TValue>[] = [];

  while (ready.length > 0) {
    const item = ready.shift()!;
    result.push(item);
    for (const next of outgoing.get(item.key) ?? []) {
      const remaining = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, remaining);
      if (remaining === 0) {
        const nextItem = extensionByKey.get(next);
        if (nextItem) {
          ready.push(nextItem);
          ready.sort(compare);
        }
      }
    }
  }

  if (result.length !== placed.length) {
    const cycle = findPlacementCycle(outgoing, indegree);
    throw new OrderedCollectionError(
      "placement_cycle",
      `Ordered extension placement contains a cycle${cycle.length ? `: ${cycle.join(" -> ")}` : "."}`,
      { cycle },
    );
  }

  return result;
}

function findPlacementCycle(
  outgoing: ReadonlyMap<string, ReadonlySet<string>>,
  indegree: ReadonlyMap<string, number>,
): string[] {
  const candidates = new Set(
    [...indegree.entries()]
      .filter(([, count]) => count > 0)
      .map(([key]) => key),
  );
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const stack: string[] = [];

  const visit = (key: string): string[] | null => {
    visiting.add(key);
    stack.push(key);
    for (const next of outgoing.get(key) ?? []) {
      if (!candidates.has(next)) continue;
      if (visiting.has(next)) {
        const start = stack.indexOf(next);
        return [...stack.slice(start), next];
      }
      if (!visited.has(next)) {
        const found = visit(next);
        if (found) return found;
      }
    }
    stack.pop();
    visiting.delete(key);
    visited.add(key);
    return null;
  };

  for (const key of [...candidates].sort()) {
    if (visited.has(key)) continue;
    const found = visit(key);
    if (found) return found;
  }
  return [];
}

function assertUniqueKeys(
  items: readonly { key: string }[],
  source: "owner" | "extension",
): void {
  const keys = new Set<string>();
  for (const item of items) {
    const key = item.key.trim();
    if (!key) {
      throw new OrderedCollectionError(
        source === "owner" ? "duplicate_owner_key" : "duplicate_extension_key",
        `${source} item keys cannot be empty.`,
      );
    }
    if (!keys.add(key)) {
      throw new OrderedCollectionError(
        source === "owner" ? "duplicate_owner_key" : "duplicate_extension_key",
        `Duplicate ${source} item key '${key}'.`,
        { itemKey: key },
      );
    }
  }
}
