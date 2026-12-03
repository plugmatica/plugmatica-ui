/**
 * Navigation menu primitives with native link/button semantics.
 * @category Navigation
 * @sidebar 1
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { isPlainPrimaryClick, useUiNavigation } from "../../../navigation";
import { clientNavigationPath } from "../../../navigation-path";
import {
  ExtensionOwnerProvider,
  useExtensionCollection,
  useSemanticExtension,
  type ExtensionPlacement,
  type SemanticExtensionProps,
} from "../../../extensions";
import type { CompiledExtensionCarrier } from "../../../extensions/compiledMetadata";
import { resolveSemanticComponentRuntime } from "../../../extensions/semanticComponent";
import {
  ExtensionErrorState,
  ExtensionLoadingState,
} from "../../extension-host";
import { getInitials } from "../../ui/avatar/utils";
import { Icon } from "../../ui/icons";
import { Popover, PopoverContent, PopoverTrigger } from "../../overlay/popover";
import { Tooltip } from "../../ui/tooltip";

/** Visual variant of a nav item. @public */
export type NavMenuVariant = "default" | "soft" | "pill";

/** Presentation density of the navigation list. @public */
export type NavMenuDisplay = "full" | "icon";

/** Data-driven nav menu item. @public */
export interface NavMenuItemData {
  /** Stable semantic identity for this navigation entry. */
  id: string;
  /** Visible navigation label. */
  label: React.ReactNode;
  /** Optional leading icon. String values resolve through the UI Kit icon registry. Label-only items fall back to initials in icon display. */
  icon?: React.ReactNode | string | null;
  /** Optional trailing badge or status content. */
  badge?: React.ReactNode;
  /** Marks this item as the current destination. */
  isActive?: boolean;
  /** Disables interaction with this item. */
  disabled?: boolean;
  /** Optional per-item visual variant override. */
  variant?: NavMenuVariant;
  /** Native destination for a leaf navigation item. */
  href?: string;
  /** Optional native link target. */
  target?: React.HTMLAttributeAnchorTarget;
  /** Optional native link relationship. */
  rel?: string;
  /** Optional download behaviour for a leaf link. */
  download?: React.AnchorHTMLAttributes<HTMLAnchorElement>["download"];
  /** Optional tooltip attached to the real interactive control. */
  tooltip?: React.ReactNode;
  /** Preferred side for the item tooltip. */
  tooltipSide?: "top" | "right" | "bottom" | "left";
  /**
   * Nested navigation entries. Children use the same data model recursively,
   * so props-first menus support arbitrary navigation depth.
   */
  children?: NavMenuItemData[];
  /** Controlled disclosure state for an item with children. */
  open?: boolean;
  /** Initial disclosure state for an uncontrolled item with children. */
  defaultOpen?: boolean;
  /** Called when the disclosure state for an item with children changes. */
  onOpenChange?: (open: boolean) => void;
  /** Optional item-local activation handler. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /**
   * Attributes and interaction handlers applied to the semantic list item.
   *
   * Use this for owner metadata and preparation behaviour such as focus/hover
   * preloading. Activation remains owned by `onClick`/`onItemSelect`.
   */
  itemProps?: Omit<
    React.LiHTMLAttributes<HTMLLIElement>,
    "children" | "onClick"
  > & {
    [attribute: `data-${string}`]: string | undefined;
  };
  /** Arbitrary owner data carried with the item for selection handlers/extensions. */
  data?: unknown;
}

/** Root nav container. @public */
export interface NavMenuProps
  extends React.HTMLAttributes<HTMLUListElement>,
    SemanticExtensionProps {
  /** Props-first navigation tree. Items may contain recursive `children`. */
  items?: NavMenuItemData[];
  /** Navigation items rendered in the footer area below the primary menu. */
  footerItems?: NavMenuItemData[];
  /** Visual variant used to render the nav menu. */
  variant?: NavMenuVariant;
  /** Reserve the icon column even when an item has no icon. @defaultValue false */
  reserveIconSpace?: boolean;
  /** Presentation mode. Icon mode keeps labels accessible while showing icon-only rows. @defaultValue "full" */
  display?: NavMenuDisplay;
  /** Side on which icon-mode hierarchy flyouts open. @defaultValue "right" */
  flyoutSide?: "left" | "right";
  onItemSelect?(item: NavMenuItemData): void | Promise<void>;
  onFooterItemSelect?(item: NavMenuItemData): void | Promise<void>;
}

export type NavMenuItemContribution = {
  key: string;
  order?: number;
  placement?: ExtensionPlacement;
  item: NavMenuItemData;
};

const NAV_MENU_OPERATIONS = ["select"] as const;

type NavActivationEvent = React.MouseEvent<HTMLElement>;
type NavActivate = (
  item: NavMenuItemData,
  event?: NavActivationEvent,
) => void | Promise<void>;

function clientPathFor(
  item: NavMenuItemData,
  event: NavActivationEvent | undefined,
): string | null {
  if (
    !item.href ||
    !event ||
    !isPlainPrimaryClick(event) ||
    (item.target && item.target !== "_self") ||
    (item.download !== undefined && item.download !== false) ||
    typeof window === "undefined"
  ) {
    return null;
  }

  return clientNavigationPath(item.href, window.location.href);
}

export function NavMenu(
  forwardedProps: NavMenuProps & CompiledExtensionCarrier,
) {
  const { t } = useUiI18n();
  const navigate = useUiNavigation();
  const runtime = resolveSemanticComponentRuntime(forwardedProps, "nav_menu");
  const hasItemsProp = forwardedProps.items !== undefined;
  const {
    __pmExtension: _compiled,
    extension: _extension,
    instanceKey: _instanceKey,
    extensionContext: _extensionContext,
    items,
    footerItems = [],
    onItemSelect,
    onFooterItemSelect,
    ...primitiveProps
  } = forwardedProps;
  const scope = useSemanticExtension({
    surface: "nav_menu",
    extensionKey: runtime.extensionKey,
    instanceKey: runtime.instanceKey,
    extensionContext: runtime.extensionContext,
    component: "NavMenu",
    operations: NAV_MENU_OPERATIONS,
  });
  const ownerItems = React.useMemo(
    () =>
      (items ?? []).map((item, index) => ({
        key: item.id,
        order: (index + 1) * 1000,
        value: item,
      })),
    [items],
  );
  const ownerFooterItems = React.useMemo(
    () =>
      footerItems.map((item, index) => ({
        key: item.id,
        order: (index + 1) * 1000,
        value: item,
      })),
    [footerItems],
  );
  const toExtensionItem = React.useCallback(
    (
      entry: import("../../../extensions/types").UiResolvedContribution<NavMenuItemContribution>,
    ) => ({
      key: entry.contribution.key || entry.extensionKey,
      order: entry.contribution.order ?? entry.order,
      placement: entry.contribution.placement,
      value: entry.contribution.item,
    }),
    [],
  );
  const main = useExtensionCollection({
    scope,
    point: "items",
    ownerItems,
    toExtensionItem,
  });
  const footer = useExtensionCollection({
    scope,
    point: "footer.items",
    ownerItems: ownerFooterItems,
    toExtensionItem,
  });

  const runSelection = React.useCallback(
    async (
      item: NavMenuItemData,
      event: NavActivationEvent | undefined,
      ownerHandler:
        | ((item: NavMenuItemData) => void | Promise<void>)
        | undefined,
    ) => {
      const clientPath = clientPathFor(item, event);
      if (clientPath) event?.preventDefault();

      await scope.runOperation(
        "select",
        { item },
        async ({ item: resolved }) => {
          await ownerHandler?.(resolved);

          if (!clientPath) return;
          if (navigate) {
            await navigate(clientPath);
          } else if (typeof window !== "undefined") {
            window.location.assign(item.href!);
          }
        },
      );
    },
    [navigate, scope],
  );

  const select = React.useCallback<NavActivate>(
    (item, event) => runSelection(item, event, onItemSelect),
    [onItemSelect, runSelection],
  );
  const selectFooter = React.useCallback<NavActivate>(
    (item, event) =>
      runSelection(item, event, onFooterItemSelect ?? onItemSelect),
    [onFooterItemSelect, onItemSelect, runSelection],
  );

  return (
    <ExtensionOwnerProvider owner={scope.owner}>
      {main.loading || footer.loading ? <ExtensionLoadingState /> : null}
      {main.error ? (
        <ExtensionErrorState error={main.error} />
      ) : footer.error ? (
        <ExtensionErrorState error={footer.error} />
      ) : null}
      <NavMenuPrimitive
        {...primitiveProps}
        {...scope.dataAttributes}
        items={
          hasItemsProp ? main.items.map((entry) => entry.value) : undefined
        }
        contributedItems={
          !hasItemsProp ? main.items.map((entry) => entry.value) : undefined
        }
        footerItems={footer.items.map((entry) => entry.value)}
        onItemActivate={select}
        onFooterItemActivate={selectFooter}
        footerAriaLabel={t("navigation.footer")}
      />
    </ExtensionOwnerProvider>
  );
}

type NavMenuPresentationContextValue = {
  display: NavMenuDisplay;
  flyoutSide: "left" | "right";
};

const NavMenuPresentationContext =
  React.createContext<NavMenuPresentationContextValue>({
    display: "full",
    flyoutSide: "right",
  });

type NavMenuFlyoutContextValue = {
  closeFlyout?: () => void;
};

const NavMenuFlyoutContext = React.createContext<NavMenuFlyoutContextValue>({});

type NavMenuPrimitiveProps = Omit<
  NavMenuProps,
  "onItemSelect" | "onFooterItemSelect"
> & {
  contributedItems?: NavMenuItemData[];
  onItemActivate?: NavActivate;
  onFooterItemActivate?: NavActivate;
  footerAriaLabel?: string;
};

function NavMenuPrimitive({
  items,
  contributedItems,
  footerItems,
  variant = "default",
  reserveIconSpace = false,
  display = "full",
  flyoutSide = "right",
  onItemActivate,
  onFooterItemActivate,
  footerAriaLabel,
  className,
  children,
  ...props
}: NavMenuPrimitiveProps) {
  const hasFooterItems = Boolean(footerItems?.length);

  return (
    <NavMenuPresentationContext.Provider value={{ display, flyoutSide }}>
      <div
        data-slot="nav-menu-container"
        data-display={display}
        className="pm-nav-container"
      >
        <ul
          data-slot="nav-menu"
          data-display={display}
          className={cn("pm-nav-root", className)}
          {...props}
        >
          {items !== undefined ? (
            items.map((item) => (
              <NavMenuDataItemView
                key={item.id}
                item={item}
                variant={variant}
                reserveIconSpace={reserveIconSpace}
                onActivate={onItemActivate}
              />
            ))
          ) : (
            <>
              {children}
              {contributedItems?.map((item) => (
                <NavMenuDataItemView
                  key={item.id}
                  item={item}
                  variant={variant}
                  reserveIconSpace={reserveIconSpace}
                  onActivate={onItemActivate}
                />
              ))}
            </>
          )}
        </ul>

        {hasFooterItems ? (
          <ul
            data-slot="nav-menu-footer"
            data-display={display}
            className="pm-nav-footer"
            aria-label={footerAriaLabel}
          >
            {footerItems!.map((item) => (
              <NavMenuDataItemView
                key={item.id}
                item={item}
                variant={item.variant ?? variant}
                reserveIconSpace={reserveIconSpace}
                onActivate={onFooterItemActivate ?? onItemActivate}
              />
            ))}
          </ul>
        ) : null}
      </div>
    </NavMenuPresentationContext.Provider>
  );
}

interface NavMenuDataItemViewProps {
  item: NavMenuItemData;
  variant: NavMenuVariant;
  reserveIconSpace: boolean;
  onActivate?: NavActivate;
}

function renderNavIcon(icon: React.ReactNode | string | null | undefined) {
  if (!icon) return undefined;
  if (typeof icon === "string") return <Icon name={icon} />;
  return icon;
}

function NavMenuDataItemView({
  item,
  variant,
  reserveIconSpace,
  onActivate,
}: NavMenuDataItemViewProps) {
  const hasChildren = Boolean(item.children?.length);

  return (
    <NavMenuItem
      icon={renderNavIcon(item.icon)}
      label={item.label}
      badge={item.badge}
      isActive={item.isActive}
      disabled={item.disabled}
      variant={item.variant ?? variant}
      collapsible={hasChildren}
      open={hasChildren ? item.open : undefined}
      defaultOpen={
        hasChildren ? (item.defaultOpen ?? Boolean(item.isActive)) : undefined
      }
      onOpenChange={hasChildren ? item.onOpenChange : undefined}
      reserveIconSpace={reserveIconSpace}
      href={hasChildren ? undefined : item.href}
      target={item.target}
      rel={item.rel}
      download={hasChildren ? undefined : item.download}
      tooltip={item.tooltip}
      tooltipSide={item.tooltipSide}
      {...item.itemProps}
      onClick={(event) => {
        if (hasChildren) return;
        item.onClick?.(event);
        if (!event.defaultPrevented) {
          void onActivate?.(item, event);
        }
      }}
    >
      {item.children?.map((child) => (
        <NavMenuDataItemView
          key={child.id}
          item={child}
          variant={variant}
          reserveIconSpace={reserveIconSpace}
          onActivate={onActivate}
        />
      ))}
    </NavMenuItem>
  );
}

/** Props for {@link NavMenuItem}. @public */
export interface NavMenuItemProps
  extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "onClick"> {
  /** Icon rendered before the navigation item label. Label-only items fall back to initials in icon display. */
  icon?: React.ReactNode;
  /** Primary visible label for the navigation item. */
  label: React.ReactNode;
  /** Optional trailing badge content displayed with the navigation item. */
  badge?: React.ReactNode;
  /** Marks the navigation item as the currently active destination. */
  isActive?: boolean;
  /** Disables interaction with the navigation item when true. */
  disabled?: boolean;
  /** Visual variant used to render the navigation item.
   * @defaultValue "default"
   */
  variant?: NavMenuVariant;
  /** Keeps labels aligned when sibling items omit icons.
   * @defaultValue false
   */
  reserveIconSpace?: boolean;
  /** Whether this item controls nested child navigation. */
  collapsible?: boolean;
  /** Controlled open state for the navigation item. */
  open?: boolean;
  /** Initial open state used when the navigation item is uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?(open: boolean): void;
  /** Native destination for a leaf item. Collapsible parents act as disclosure buttons. */
  href?: string;
  /** Anchor target used when the item navigates to an href. */
  target?: React.HTMLAttributeAnchorTarget;
  /** Anchor relationship attribute used when the item navigates to an href. */
  rel?: string;
  /** Anchor download attribute used when the item points to a downloadable resource. */
  download?: React.AnchorHTMLAttributes<HTMLAnchorElement>["download"];
  /** Optional tooltip attached to the actual interactive anchor/button. */
  tooltip?: React.ReactNode;
  /** Preferred side on which the item tooltip is displayed. */
  tooltipSide?: "top" | "right" | "bottom" | "left";
  onClick?(event: React.MouseEvent<HTMLElement>): void;
}

/** A single semantic navigation item. @public */
export function NavMenuItem({
  icon,
  label,
  badge,
  isActive = false,
  disabled = false,
  variant = "default",
  reserveIconSpace = false,
  collapsible = false,
  open: controlledOpen,
  defaultOpen,
  onOpenChange,
  onClick,
  href,
  target,
  rel,
  download,
  tooltip,
  tooltipSide,
  className,
  children,
  ...liProps
}: NavMenuItemProps) {
  const navigate = useUiNavigation();
  const { display, flyoutSide } = React.useContext(NavMenuPresentationContext);
  const flyout = React.useContext(NavMenuFlyoutContext);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(
    defaultOpen ?? false,
  );
  const submenuId = React.useId();
  const flyoutTitleId = `${submenuId}-title`;
  const hasSubmenu = collapsible && React.Children.count(children) > 0;
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
  const initials =
    display === "icon" && !icon && typeof label === "string"
      ? getInitials(label)
      : "";
  const displayIcon =
    icon ??
    (initials ? (
      <span className="pm-nav-item-initials">{initials}</span>
    ) : undefined);
  const showIconSlot = Boolean(displayIcon) || reserveIconSpace;
  // Numeric 0 is a legitimate badge (for example an unread count).
  const hasBadge = badge !== undefined && badge !== null && badge !== false;
  const interactive = hasSubmenu || Boolean(href) || Boolean(onClick);

  const setDisclosureOpen = React.useCallback(
    (next: boolean) => {
      if (disabled) return;
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [controlledOpen, disabled, onOpenChange],
  );

  const toggle = React.useCallback(() => {
    if (!hasSubmenu || disabled) return;
    setDisclosureOpen(!open);
  }, [disabled, hasSubmenu, open, setDisclosureOpen]);

  const handleActivation = async (event: React.MouseEvent<HTMLElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }

    if (hasSubmenu) {
      if (display === "icon") {
        // Radix Popover owns the open/close transition in icon presentation.
        // Keep the navigation rail compact instead of widening its host.
        onClick?.(event);
        return;
      }

      event.preventDefault();
      toggle();
      onClick?.(event);
      return;
    }

    onClick?.(event);
    flyout.closeFlyout?.();
    if (
      event.defaultPrevented ||
      !href ||
      !navigate ||
      !isPlainPrimaryClick(event)
    ) {
      return;
    }
    if (
      (target && target !== "_self") ||
      (download !== undefined && download !== false) ||
      typeof window === "undefined"
    )
      return;

    const clientPath = clientNavigationPath(href, window.location.href);
    if (!clientPath) return;

    event.preventDefault();
    await navigate(clientPath);
  };

  const content = (
    <>
      {showIconSlot ? (
        <span
          className="pm-nav-item-icon"
          data-empty={!displayIcon ? "true" : "false"}
          data-fallback={initials ? "initials" : undefined}
          aria-hidden="true"
        >
          {displayIcon}
        </span>
      ) : null}
      <span className="pm-nav-item-label">{label}</span>
      <span className="pm-nav-item-right">
        {hasBadge ? <span className="pm-nav-item-badge">{badge}</span> : null}
        {hasSubmenu && !hasBadge ? (
          <span
            className="pm-nav-item-arrow"
            data-open={open ? "true" : "false"}
            aria-hidden="true"
          >
            <svg viewBox="0 0 16 16" focusable="false">
              <path
                d="M6 4l4 4-4 4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        ) : null}
      </span>
    </>
  );

  const shared = {
    "aria-current": isActive ? ("page" as const) : undefined,
    "data-variant": variant,
    "data-active": isActive ? "true" : "false",
    "data-has-icon": displayIcon ? "true" : "false",
    "data-icon-fallback": initials ? "initials" : undefined,
    "data-reserve-icon-space": reserveIconSpace ? "true" : "false",
    className: "pm-nav-item-main",
  };

  let control: React.ReactElement;
  if (hasSubmenu) {
    control = (
      <button
        type="button"
        {...shared}
        disabled={disabled}
        aria-expanded={open}
        {...(display === "full" ? { "aria-controls": submenuId } : {})}
        onClick={handleActivation}
      >
        {content}
      </button>
    );
  } else if (href) {
    control = (
      <a
        {...shared}
        href={disabled ? undefined : href}
        target={target}
        rel={rel}
        download={download}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={handleActivation}
      >
        {content}
      </a>
    );
  } else if (interactive) {
    control = (
      <button
        type="button"
        {...shared}
        disabled={disabled}
        onClick={handleActivation}
      >
        {content}
      </button>
    );
  } else {
    control = (
      <span {...shared} aria-current={isActive ? "page" : undefined}>
        {content}
      </span>
    );
  }

  const resolvedTooltip = tooltip ?? (display === "icon" ? label : undefined);
  const resolvedTooltipSide =
    tooltipSide ?? (display === "icon" ? flyoutSide : "right");
  const submenuVisible = display === "full" && open;
  const iconFlyout = hasSubmenu && display === "icon";

  const withTooltip = (element: React.ReactElement) =>
    resolvedTooltip ? (
      <Tooltip content={resolvedTooltip} side={resolvedTooltipSide}>
        {element}
      </Tooltip>
    ) : (
      element
    );

  if (iconFlyout) {
    const trigger = <PopoverTrigger asChild>{control}</PopoverTrigger>;

    return (
      <li
        data-slot="nav-item"
        className={cn("pm-nav-item", className)}
        {...liProps}
      >
        <Popover open={open} onOpenChange={setDisclosureOpen}>
          {withTooltip(trigger)}
          <PopoverContent
            side={flyoutSide}
            align="start"
            sideOffset={8}
            collisionPadding={12}
            className="pm-nav-flyout"
          >
            <nav className="pm-nav-flyout-nav" aria-labelledby={flyoutTitleId}>
              <div id={flyoutTitleId} className="pm-nav-flyout-title">
                {label}
              </div>
              <NavMenuPresentationContext.Provider
                value={{ display: "full", flyoutSide }}
              >
                <NavMenuFlyoutContext.Provider
                  value={{ closeFlyout: () => setDisclosureOpen(false) }}
                >
                  <ul className="pm-nav-root pm-nav-flyout-list">{children}</ul>
                </NavMenuFlyoutContext.Provider>
              </NavMenuPresentationContext.Provider>
            </nav>
          </PopoverContent>
        </Popover>
      </li>
    );
  }

  return (
    <li
      data-slot="nav-item"
      className={cn("pm-nav-item", className)}
      {...liProps}
    >
      {withTooltip(control)}
      {hasSubmenu ? (
        <div
          id={submenuId}
          className="pm-nav-subwrapper"
          data-state={submenuVisible ? "open" : "closed"}
          aria-hidden={!submenuVisible}
          inert={!submenuVisible}
        >
          <div className="pm-nav-subcontent">
            <ul className="pm-nav-sublist">{children}</ul>
          </div>
        </div>
      ) : null}
    </li>
  );
}
