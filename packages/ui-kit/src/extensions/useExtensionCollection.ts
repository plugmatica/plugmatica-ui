import * as React from "react";

import { mergeOrderedItems, OrderedCollectionError } from "./mergeOrderedItems";
import { useUiExtensionRuntime } from "./runtime";
import type { OrderedExtensionItem, OrderedOwnerItem } from "./types";
import { useExtensionContributions } from "./useExtensionContributions";
import type { ExtensionSurfaceScope } from "./useExtensionSurface";

/** Shared ordered-collection adapter for semantic collection points. */
export function useExtensionCollection<
  TContribution,
  TValue,
  TPayload = unknown,
>({
  scope,
  point,
  payload,
  ownerItems,
  toExtensionItem,
}: {
  scope: ExtensionSurfaceScope;
  point: string;
  payload?: TPayload;
  ownerItems: readonly OrderedOwnerItem<TValue>[];
  toExtensionItem(
    contribution: import("./types").UiResolvedContribution<TContribution>,
  ): OrderedExtensionItem<TValue>;
}) {
  const runtime = useUiExtensionRuntime();
  const state = useExtensionContributions<TContribution, TPayload>({
    scope,
    point,
    payload,
  });

  const merged = React.useMemo(() => {
    try {
      return {
        items: mergeOrderedItems(
          ownerItems,
          state.contributions.map(toExtensionItem),
        ),
        placementError: null as Error | null,
      };
    } catch (value) {
      const error = value instanceof Error ? value : new Error(String(value));
      // Keep owner UI available while surfacing the extension failure through
      // the component error state and runtime diagnostics.
      return {
        items: ownerItems.map((item) => ({
          key: item.key,
          order: item.order,
          priority: item.priority ?? 0,
          source: "owner" as const,
          value: item.value,
        })),
        placementError: error,
      };
    }
  }, [ownerItems, state.contributions, toExtensionItem]);

  React.useEffect(() => {
    const error = merged.placementError;
    if (!error || !scope.surfaceKey) return;
    runtime.reportDiagnostic?.({
      surface: scope.surface,
      surfaceKey: scope.surfaceKey,
      instanceKey: scope.instanceKey,
      extensionContext: scope.extensionContext,
      point,
      action: "ordered_collection_invalid",
      message: error.message,
      details:
        error instanceof OrderedCollectionError
          ? {
              code: error.code,
              itemKey: error.itemKey,
              anchorKey: error.anchorKey,
              cycle: error.cycle,
            }
          : undefined,
    });
  }, [merged.placementError, point, runtime, scope]);

  return {
    ...state,
    items: merged.items,
    error: state.error ?? merged.placementError,
  };
}
