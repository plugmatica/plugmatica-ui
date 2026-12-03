import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { useInheritedDirection } from "../../../foundations/lib/useInheritedDirection";
import { useUiI18n } from "../../../i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../../overlay/dropdown-menu";
import { readTabOverflow, revealTab, scrollTabs } from "./tabOverflow";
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
  extends Omit<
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
    dir,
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

  const { t } = useUiI18n();
  const root = React.useRef<React.ElementRef<typeof TabsPrimitive.Root>>(null);
  React.useImperativeHandle(ref, () => root.current!, []);
  const direction = useInheritedDirection(root, dir);
  const horizontal = props.orientation !== "vertical";
  const shellRef = React.useRef<HTMLDivElement>(null);
  const listRef =
    React.useRef<React.ElementRef<typeof TabsPrimitive.List>>(null);
  const [overflow, setOverflow] = React.useState({
    visible: false,
    before: false,
    after: false,
  });
  const measure = React.useCallback(() => {
    const shell = shellRef.current,
      list = listRef.current;
    if (!shell || !list) return;
    const next = readTabOverflow(shell, list);
    setOverflow((previous) =>
      previous.visible === next.visible &&
      previous.before === next.before &&
      previous.after === next.after
        ? previous
        : next,
    );
  }, []);
  const revealActive = React.useCallback(() => {
    const list = listRef.current;
    if (horizontal && list)
      revealTab(list, list.querySelector('[role="tab"][data-state="active"]'));
  }, [horizontal]);
  React.useLayoutEffect(() => {
    const shell = shellRef.current,
      list = listRef.current;
    if (!horizontal || !shell || !list) return;
    measure();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            measure();
            revealActive();
          });
    observer?.observe(shell);
    observer?.observe(list);
    for (const trigger of Array.from(list.children)) observer?.observe(trigger);
    return () => observer?.disconnect();
  }, [horizontal, model.items, variant, direction, measure, revealActive]);
  React.useLayoutEffect(() => {
    if (!horizontal) return;
    revealActive();
    measure();
  }, [
    horizontal,
    model.value,
    direction,
    overflow.visible,
    revealActive,
    measure,
  ]);
  const list = (
    <TabsPrimitive.List
      ref={listRef}
      data-variant={variant}
      data-orientation={props.orientation ?? "horizontal"}
      className={cn("pm-tabs-list", listClassName)}
      aria-label={tabListAriaLabel}
      aria-labelledby={tabListAriaLabelledBy}
      onScroll={horizontal ? measure : undefined}
      onFocusCapture={
        horizontal
          ? (event) => {
              const target = (event.target as HTMLElement).closest<HTMLElement>(
                '[role="tab"]',
              );
              if (listRef.current) revealTab(listRef.current, target);
            }
          : undefined
      }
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
  );
  const scroll = (step: -1 | 1) => {
    if (listRef.current) scrollTabs(listRef.current, step);
    measure();
  };

  return (
    <ExtensionOwnerProvider owner={model.scope.owner}>
      <TabsPrimitive.Root
        ref={root}
        {...props}
        dir={direction}
        className={cn("pm-tabs", className)}
        {...model.scope.dataAttributes}
        value={model.value}
        onValueChange={(next) => void model.select(next)}
      >
        {model.loading ? <ExtensionLoadingState /> : null}
        {model.error ? <ExtensionErrorState error={model.error} /> : null}
        {horizontal ? (
          <div
            ref={shellRef}
            className="pm-tabs-strip"
            data-overflow={overflow.visible ? "true" : undefined}
          >
            {overflow.visible && (
              <button
                type="button"
                className="pm-tabs-scroll-control"
                aria-label={t("tabs.scrollPrevious")}
                aria-disabled={!overflow.before}
                onClick={() => overflow.before && scroll(-1)}
              >
                <ChevronLeft
                  aria-hidden="true"
                  className="pm-tabs-scroll-chevron"
                />
              </button>
            )}
            {list}
            {overflow.visible && (
              <>
                <button
                  type="button"
                  className="pm-tabs-scroll-control"
                  aria-label={t("tabs.scrollNext")}
                  aria-disabled={!overflow.after}
                  onClick={() => overflow.after && scroll(1)}
                >
                  <ChevronRight
                    aria-hidden="true"
                    className="pm-tabs-scroll-chevron"
                  />
                </button>
                <DropdownMenu dir={direction}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="pm-tabs-scroll-control"
                      aria-label={t("tabs.more")}
                    >
                      <MoreHorizontal aria-hidden="true" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuRadioGroup
                      value={model.value}
                      onValueChange={(next) => void model.select(next)}
                    >
                      {model.items.map((item) => (
                        <DropdownMenuRadioItem
                          key={item.key}
                          value={item.key}
                          disabled={item.disabled}
                        >
                          {item.label}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        ) : (
          list
        )}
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
