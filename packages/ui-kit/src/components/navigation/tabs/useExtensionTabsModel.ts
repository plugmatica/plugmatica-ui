import * as React from "react";

import {
  useExtensionCollection,
  useSemanticExtension,
  type ExtensionPlacement,
} from "../../../extensions";

export type TabContribution = {
  key: string;
  label?: React.ReactNode;
  order?: number;
  placement?: ExtensionPlacement;
  disabled?: boolean;
  render(): React.ReactNode;
};

export type ExtensionTabsModelItem = {
  key: string;
  label: React.ReactNode;
  order?: number;
  disabled?: boolean;
  content: React.ReactNode;
};

export function useExtensionTabsModel({
  extensionKey,
  instanceKey,
  extensionContext,
  value,
  defaultValue,
  onValueChange,
  items: ownerItems,
}: {
  extensionKey?: string;
  instanceKey?: string;
  extensionContext?: unknown;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void | Promise<void>;
  items: readonly ExtensionTabsModelItem[];
}) {
  const scope = useSemanticExtension({
    surface: "tabs",
    extensionKey,
    instanceKey,
    extensionContext,
    component: "Tabs",
  });
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
  const selected = value ?? internalValue;
  const resolvePayload = React.useMemo(() => ({ value: selected }), [selected]);
  const owner = React.useMemo(
    () =>
      ownerItems.map((item, index) => ({
        key: item.key,
        order: item.order ?? (index + 1) * 1000,
        value: item,
      })),
    [ownerItems],
  );
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../../extensions/types").UiResolvedContribution<TabContribution>,
    ) => ({
      key: entry.contribution.key || entry.extensionKey,
      order: entry.contribution.order ?? entry.order,
      placement: entry.contribution.placement,
      value: {
        key: entry.contribution.key || entry.extensionKey,
        label: entry.contribution.label ?? entry.label ?? entry.extensionKey,
        order: entry.contribution.order ?? entry.order,
        disabled: entry.contribution.disabled,
        content: entry.contribution.render(),
      },
    }),
    [],
  );
  const collection = useExtensionCollection({
    scope,
    point: "items",
    payload: resolvePayload,
    ownerItems: owner,
    toExtensionItem,
  });
  const items = React.useMemo(
    () => collection.items.map((item) => item.value),
    [collection.items],
  );
  const effectiveValue = selected || items[0]?.key || "";
  const payload = React.useMemo(
    () => ({ value: effectiveValue }),
    [effectiveValue],
  );
  const select = React.useCallback(
    async (next: string) => {
      await scope.runOperation(
        "change",
        { previous: effectiveValue, next },
        async ({ next: resolved }) => {
          if (value === undefined) setInternalValue(resolved);
          await onValueChange?.(resolved);
        },
      );
    },
    [effectiveValue, onValueChange, scope, value],
  );
  return {
    scope,
    items,
    value: effectiveValue,
    payload,
    select,
    loading: collection.loading,
    error: collection.error,
  };
}
