import * as React from "react";

import type { ActionDefinition, ActionHandler } from "./ActionDefinition";
import { Button, type ButtonProps } from "./Button";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";

/** @internal Validate stable sibling identities before rendering semantic actions. */
export function assertUniqueStableKeys(
  keys: readonly unknown[],
  owner: string,
  kind = "action",
): void {
  const seen = new Set<string>();

  for (const rawKey of keys) {
    if (typeof rawKey !== "string" || !rawKey.trim()) {
      throw new Error(
        `${owner}: ${kind} keys must be non-empty stable strings.`,
      );
    }

    const key = rawKey.trim();

    if (seen.has(key)) {
      throw new Error(`${owner}: duplicate ${kind} key '${key}'.`);
    }

    seen.add(key);
  }
}

type ActionButtonProps<TData = unknown> = Omit<
  ButtonProps,
  | "action"
  | "actionData"
  | "children"
  | "extension"
  | "extensionOrder"
  | "leading"
  | "trailing"
  | "onActionResult"
  | "onActionError"
> & {
  definition: ActionDefinition<TData>;
  onAction?: ActionHandler<TData>;
};

/**
 * Package-internal renderer for a structured action definition.
 *
 * Rendering always goes through the canonical extension-aware Button, never
 * ButtonPrimitive. A data-defined action therefore participates in exactly the
 * same `action.click` lifecycle as an explicitly authored Button.
 *
 * @internal
 */
export const ActionButton = React.forwardRef<
  HTMLButtonElement,
  ActionButtonProps
>(function ActionButton(
  {
    definition,
    onAction,
    className,
    variant,
    color,
    size,
    iconSize,
    density,
    shape,
    justify,
    disabled,
    loading,
    "aria-label": ariaLabel,
    ...buttonProps
  },
  ref,
) {
  if (definition.hidden) return null;

  const rawKey = definition.key;

  if (typeof rawKey !== "string" || !rawKey.trim()) {
    throw new Error("ActionDefinition.key must be a non-empty stable string.");
  }

  const key = rawKey.trim();
  if (!key) {
    throw new Error("ActionDefinition.key must be a non-empty stable string.");
  }

  return (
    <Button
      {...buttonProps}
      ref={ref}
      {...{
        __pmExtension: (
          definition as ActionDefinition & CompiledExtensionCarrier
        ).__pmExtension,
      }}
      extension={definition.extension ?? key}
      extensionOrder={definition.order}
      actionData={definition.data}
      action={onAction ? (payload) => onAction(definition, payload) : undefined}
      variant={variant ?? definition.variant}
      color={color ?? definition.color}
      size={size}
      iconSize={iconSize}
      density={density}
      shape={shape}
      justify={justify}
      disabled={Boolean(disabled || definition.disabled)}
      loading={Boolean(loading || definition.loading)}
      leading={definition.icon}
      trailing={definition.trailing}
      aria-label={definition.ariaLabel ?? ariaLabel}
      className={className}
    >
      {definition.label}
    </Button>
  );
});

ActionButton.displayName = "ActionButton";
