import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import {
  ExtensionOwnerProvider,
  type SemanticExtensionProps,
} from "../../../extensions";
import { type CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import { cn } from "../../../foundations/lib/cn";
import {
  ExtensionErrorState,
  ExtensionLoadingState,
} from "../../extension-host";
import { useExtensionTabsModel } from "./useExtensionTabsModel";
export type { TabContribution } from "./useExtensionTabsModel";

export interface TabItem {
  label: React.ReactNode;
  value: string;
  content: React.ReactNode;
  order?: number;
  disabled?: boolean;
}

export interface TabsProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
      "children" | "onValueChange"
    >,
    SemanticExtensionProps {
  /** Items rendered by the tabs. */
  items: TabItem[];
  /** Visual variant used to render the tabs. */
  variant?: "solid" | "underline";
  /** Additional CSS class names applied to the tab-list container. */
  listClassName?: string;
  /** Additional CSS class names applied to the component content region. */
  contentClassName?: string;
  /** Accessible name applied to the tab list when no visible label names it. */
  tabListAriaLabel?: string;
  /** ID of visible content that labels the tab list. */
  tabListAriaLabelledBy?: string;
  /** Called when the component value changes. */
  onValueChange?: (value: string) => void | Promise<void>;
}

export const Tabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  TabsProps
>((forwardedProps, ref) => {
  const {
    __pmExtension: _compiledExtension,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    items,
    variant = "solid",
    listClassName,
    contentClassName,
    tabListAriaLabel,
    tabListAriaLabelledBy,
    className,
    value,
    defaultValue,
    onValueChange,
    ...props
  } = forwardedProps as TabsProps & CompiledExtensionCarrier;
  const runtime = resolveSemanticComponentRuntime(
    forwardedProps as TabsProps & CompiledExtensionCarrier,
    "tabs",
  );
  const ownerItems = React.useMemo(
    () =>
      items.map((item, index) => ({
        key: item.value,
        label: item.label,
        content: item.content,
        disabled: item.disabled,
        order: item.order ?? (index + 1) * 1000,
      })),
    [items],
  );
  const model = useExtensionTabsModel({
    extensionKey: runtime.extensionKey ?? undefined,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    value,
    defaultValue,
    onValueChange,
    items: ownerItems,
  });

  return (
    <ExtensionOwnerProvider owner={model.scope.owner}>
      <TabsPrimitive.Root
        ref={ref}
        {...props}
        className={cn("pm-tabs", className)}
        {...model.scope.dataAttributes}
        value={model.value}
        onValueChange={(next) => void model.select(next)}
      >
        {model.loading ? <ExtensionLoadingState /> : null}
        {model.error ? <ExtensionErrorState error={model.error} /> : null}
        <TabsPrimitive.List
          data-variant={variant}
          data-orientation={props.orientation ?? "horizontal"}
          className={cn("pm-tabs-list", listClassName)}
          aria-label={tabListAriaLabel}
          aria-labelledby={tabListAriaLabelledBy}
        >
          {model.items.map((item) => (
            <TabsPrimitive.Trigger
              key={item.key}
              value={item.key}
              disabled={item.disabled}
              className="pm-tabs-trigger"
            >
              {item.label}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>
        {model.scope.render("actions", model.payload)}
        {model.scope.render("content.before", model.payload)}
        {model.items.map((item) => (
          <TabsPrimitive.Content
            key={item.key}
            value={item.key}
            className={cn("pm-tabs-content", contentClassName)}
          >
            {item.content}
          </TabsPrimitive.Content>
        ))}
        {model.scope.render("content.after", model.payload)}
      </TabsPrimitive.Root>
    </ExtensionOwnerProvider>
  );
});

Tabs.displayName = "Tabs";
export default Tabs;
