import * as ToolbarPrimitive from "@radix-ui/react-toolbar";
import * as React from "react";

import { cn } from "../../../foundations/lib/cn";
import {
  ActionButton,
  assertUniqueStableKeys,
} from "../../ui/button/ActionButton";
import type {
  ActionDefinition,
  ActionHandler,
} from "../../ui/button/ActionDefinition";
import { Button } from "../../ui/button/Button";

export type ToolbarChoice = {
  /** Stable identity within the owning group. */
  key: string;
  label?: React.ReactNode;
  icon?: React.ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
};

export type ToolbarActionItem = ActionDefinition & {
  type: "action";
};

export type ToolbarToggleItem = {
  type: "toggle";
  /** Stable semantic identity of this toggle action. */
  key: string;
  label?: React.ReactNode;
  icon?: React.ReactNode;
  ariaLabel?: string;
  pressed?: boolean;
  disabled?: boolean;
};

export type ToolbarSingleGroup = {
  type: "group";
  /** Stable identity used to namespace the group's choices. */
  key: string;
  /** Accessible label for the grouped toggle controls. */
  ariaLabel?: string;
  items: ToolbarChoice[];
  selectionType?: "single";
  value?: string;
};

export type ToolbarMultipleGroup = {
  type: "group";
  /** Stable identity used to namespace the group's choices. */
  key: string;
  /** Accessible label for the grouped toggle controls. */
  ariaLabel?: string;
  items: ToolbarChoice[];
  selectionType: "multiple";
  value?: string[];
};

export type ToolbarSeparatorItem = {
  type: "separator";
  /** Stable render identity; separators do not create extension actions. */
  key: string;
};

/**
 * Declarative Toolbar model.
 *
 * Interactive definitions are data-only. Behaviour is supplied by the
 * Toolbar-level callbacks so the model remains inspectable and can later be
 * produced by configuration or low-code tooling.
 */
export type ToolbarItem =
  | ToolbarActionItem
  | ToolbarToggleItem
  | ToolbarSingleGroup
  | ToolbarMultipleGroup
  | ToolbarSeparatorItem;

export interface ToolbarProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Root>,
    "children"
  > {
  /** Structured toolbar controls. Prefer this over custom children. */
  items?: ToolbarItem[];
  /** Executes `action` items through the standard Plugmatica action lifecycle. */
  onAction?: ActionHandler;
  /** Controlled-state callback for standalone toggle items. */
  onToggleChange?: (item: ToolbarToggleItem, pressed: boolean) => void;
  /** Controlled-state callback for single/multiple selection groups. */
  onGroupValueChange?: (
    group: ToolbarSingleGroup | ToolbarMultipleGroup,
    value: string | string[],
  ) => void;
  /**
   * Escape hatch for controls the Toolbar model does not understand.
   * Custom children remain the component consumer responsibility and are not converted
   * into declarative Toolbar actions.
   */
  children?: React.ReactNode;
}

/**
 * Accessible, props-first toolbar.
 *
 * Action/toggle definitions render through the canonical semantic Button so
 * they participate in the same Plugmatica action contract as explicit Buttons.
 */
export const Toolbar = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.Root>,
  ToolbarProps
>(
  (
    {
      className,
      items,
      onAction,
      onToggleChange,
      onGroupValueChange,
      children,
      ...props
    },
    ref,
  ) => {
    const semanticKeys = React.useMemo(() => {
      assertUniqueStableKeys(
        (items ?? []).map((item) => item.key),
        "Toolbar",
        "item",
      );

      return (items ?? []).flatMap((item) => {
        if (item.type === "separator") return [];
        if (item.type === "group") {
          assertUniqueStableKeys(
            item.items.map((choice) => choice.key),
            `Toolbar group '${item.key}'`,
            "choice",
          );
          return item.items.map((choice) => `${item.key}.${choice.key}`);
        }
        return [item.key];
      });
    }, [items]);
    assertUniqueStableKeys(semanticKeys, "Toolbar");

    return (
      <ToolbarPrimitive.Root
        ref={ref}
        className={cn("pm-toolbar", className)}
        {...props}
      >
        {items?.map((item) => {
          if (item.type === "action" && item.hidden) return null;

          if (item.type === "separator") {
            return (
              <ToolbarPrimitive.Separator
                key={item.key}
                className="pm-toolbar-separator"
              />
            );
          }

          if (item.type === "group") {
            const selected = new Set(
              item.selectionType === "multiple"
                ? (item.value ?? [])
                : item.value
                  ? [item.value]
                  : [],
            );

            return (
              <div
                key={item.key}
                role="group"
                aria-label={item.ariaLabel}
                className="pm-toolbar-group"
              >
                {item.items.map((choice) => {
                  const pressed = selected.has(choice.key);
                  const nextValue =
                    item.selectionType === "multiple"
                      ? pressed
                        ? [...selected].filter((value) => value !== choice.key)
                        : [...selected, choice.key]
                      : pressed
                        ? ""
                        : choice.key;

                  return (
                    <ToolbarPrimitive.Button key={choice.key} asChild>
                      <Button
                        extension={`${item.key}.${choice.key}`}
                        actionData={{
                          toolbarGroupKey: item.key,
                          toolbarChoiceKey: choice.key,
                          selectionType: item.selectionType ?? "single",
                          value: item.value,
                          nextValue,
                        }}
                        action={
                          onGroupValueChange
                            ? () => onGroupValueChange(item, nextValue)
                            : undefined
                        }
                        variant="text"
                        size="sm"
                        leading={choice.icon}
                        className="pm-toolbar-item"
                        aria-pressed={pressed}
                        data-state={pressed ? "on" : "off"}
                        aria-label={
                          choice.ariaLabel ??
                          (typeof choice.label === "string"
                            ? choice.label
                            : undefined)
                        }
                        disabled={choice.disabled}
                      >
                        {choice.label}
                      </Button>
                    </ToolbarPrimitive.Button>
                  );
                })}
              </div>
            );
          }

          if (item.type === "toggle") {
            const pressed = Boolean(item.pressed);
            return (
              <ToolbarPrimitive.Button key={item.key} asChild>
                <Button
                  extension={item.key}
                  actionData={{
                    toolbarItemKey: item.key,
                    pressed,
                    nextPressed: !pressed,
                  }}
                  action={
                    onToggleChange
                      ? () => onToggleChange(item, !pressed)
                      : undefined
                  }
                  variant="text"
                  size="sm"
                  leading={item.icon}
                  className="pm-toolbar-item"
                  aria-pressed={pressed}
                  data-state={pressed ? "on" : "off"}
                  aria-label={
                    item.ariaLabel ??
                    (typeof item.label === "string" ? item.label : undefined)
                  }
                  disabled={item.disabled}
                >
                  {item.label}
                </Button>
              </ToolbarPrimitive.Button>
            );
          }

          const { type: _type, ...definition } = item;
          return (
            <ToolbarPrimitive.Button key={item.key} asChild>
              <ActionButton
                definition={definition}
                onAction={onAction}
                variant="text"
                size="sm"
                className="pm-toolbar-item"
              />
            </ToolbarPrimitive.Button>
          );
        })}
        {children}
      </ToolbarPrimitive.Root>
    );
  },
);

Toolbar.displayName = "Toolbar";
