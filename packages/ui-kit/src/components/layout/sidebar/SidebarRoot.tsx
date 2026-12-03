"use client";

/**
 * Core sidebar layout primitives (root panel, inset, rail).
 *
 * @category Navigation
 * @sidebar 1
 */

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../../ui/sheet/index";
import type {
  NavMenuItemData,
  NavMenuVariant,
} from "../../navigation/nav-menu/index";
import {
  SidebarAction,
  type SidebarActionProps,
  SidebarUser,
  type SidebarUserProps,
} from "./SidebarFooterItems";
import { SidebarMenu, type SidebarMenuProps } from "./SidebarMenu";
import { SidebarPresentationProvider } from "./SidebarPresentationContext";
import { useSidebar } from "./SidebarProvider";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarSeparator,
} from "./SidebarSections";

/**
 * Navigation item accepted by Sidebar's props-first layout API.
 *
 * Sidebar normalizes this shape into {@link NavMenuItemData} and delegates
 * rendering, hierarchy and activation to NavMenu.
 * @public
 */
export interface SidebarNavItem {
  id?: string;
  label: React.ReactNode;
  /** Native leaf destination when href is not supplied. */
  url?: string;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  icon?: React.ReactNode | string | null;
  isActive?: boolean;
  disabled?: boolean;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  badge?: React.ReactNode;
  variant?: NavMenuVariant;
  /** Nested navigation entries when children is not supplied. */
  items?: SidebarNavigationItem[];
  children?: SidebarNavigationItem[];
  data?: unknown;
}

/** Navigation entries accepted by Sidebar. @public */
export type SidebarNavigationItem = NavMenuItemData | SidebarNavItem;

export type SidebarContentItem =
  | {
      type: "group";
      key?: string;
      label?: React.ReactNode;
      action?: { label: string; icon: React.ReactNode; onClick?: () => void };
      items: SidebarNavigationItem[];
      separator?: "top" | "bottom" | "none";
    }
  | {
      type: "separator";
      key?: string;
    }
  | {
      type: "custom";
      key?: string;
      children: React.ReactNode;
    };

export interface SidebarHeaderConfig {
  label?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

/** High-level navigation configuration rendered through SidebarMenu/NavMenu. @public */
export interface SidebarNavigationConfig
  extends Omit<SidebarMenuProps, "children" | "items"> {
  /** Props-first navigation tree. */
  items: SidebarNavigationItem[];
  /** Accessible label for the navigation landmark wrapping the menu. */
  ariaLabel?: string;
  /** Attributes applied to the navigation landmark around SidebarMenu. */
  landmarkProps?: Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
    [attribute: `data-${string}`]: string | undefined;
  };
  /** Additional inspection metadata forwarded to SidebarMenu. */
  [attribute: `data-${string}`]: string | undefined;
}

export interface SidebarFooterConfig {
  /** Sidebar-aware action. Rail mode renders its icon or generated initials. */
  action?: SidebarActionProps;
  /** Sidebar-aware user/account block. Rail mode renders only the avatar. */
  user?: SidebarUserProps;
  /** Additional footer content. Use Sidebar-aware primitives for rail adaptation. */
  children?: React.ReactNode;
}

export interface SidebarProps extends React.ComponentProps<"aside"> {
  /** Side of the viewport on which the sidebar is rendered. */
  side?: "left" | "right";
  /** Visual variant used to render the sidebar. */
  variant?: "sidebar" | "floating" | "inset";
  /** Collapse behaviour used when the sidebar is reduced or hidden. */
  collapsible?: "offcanvas" | "icon" | "none";
  /**
   * Positioning strategy for desktop.
   *
   * - "fixed": pinned to viewport (default shell layout)
   * - "embedded": positioned relative to its parent container
   *
   * @defaultValue "fixed"
   */
  position?: "fixed" | "embedded";

  /**
   * High-level configuration props (props-first API)
   */
  header?: SidebarHeaderConfig;
  /**
   * Primary navigation configuration. Prefer this when the sidebar represents
   * an application shell and needs NavMenu extension/select configuration.
   */
  navigation?: SidebarNavigationConfig;
  /**
   * Navigation entries and Sidebar-only structural blocks. Navigation entries
   * are rendered by NavMenu; use NavMenuItemData for the canonical item model.
   */
  items?: (SidebarContentItem | SidebarNavigationItem)[];
  /** Content rendered in the sidebar footer area. */
  footer?: SidebarFooterConfig | React.ReactNode;
}

function slugForSidebarItem(label: React.ReactNode) {
  if (typeof label !== "string") return "item";
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "item";
}

function normalizeSidebarNavItem(
  item: SidebarNavigationItem,
  path: number[],
): NavMenuItemData {
  const legacy = item as SidebarNavItem;
  const canonical = item as NavMenuItemData;
  const nested = legacy.children ?? legacy.items;
  const children = nested?.map((child, index) =>
    normalizeSidebarNavItem(child, [...path, index]),
  );
  const hasChildren = Boolean(children?.length);
  const href = legacy.href ?? legacy.url;
  const id =
    legacy.id ??
    `sidebar-${path.join("-")}-${slugForSidebarItem(legacy.label)}`;

  return {
    id,
    label: legacy.label,
    icon: legacy.icon,
    badge: legacy.badge,
    isActive: legacy.isActive,
    disabled: legacy.disabled,
    variant: legacy.variant,
    href: hasChildren ? undefined : href,
    target: legacy.target,
    rel: legacy.rel,
    download: canonical.download,
    tooltip: canonical.tooltip,
    tooltipSide: canonical.tooltipSide,
    children,
    open: hasChildren ? canonical.open : undefined,
    defaultOpen: hasChildren ? canonical.defaultOpen : undefined,
    onOpenChange: hasChildren ? canonical.onOpenChange : undefined,
    onClick: canonical.onClick,
    itemProps: canonical.itemProps,
    data: legacy.data,
  };
}

function normalizeSidebarNavItems(
  items: SidebarNavigationItem[],
  pathSeed: number[],
) {
  return items.map((item, index) =>
    normalizeSidebarNavItem(item, [...pathSeed, index]),
  );
}

function renderNavItems(
  items: SidebarNavigationItem[],
  pathSeed: number[],
  menuProps?: Omit<SidebarMenuProps, "children" | "items">,
) {
  return (
    <SidebarMenu
      {...menuProps}
      items={normalizeSidebarNavItems(items, pathSeed)}
    />
  );
}

function isBlock(
  item: SidebarContentItem | SidebarNavigationItem,
): item is SidebarContentItem {
  return (
    typeof item === "object" &&
    item !== null &&
    "type" in item &&
    (item.type === "group" ||
      item.type === "separator" ||
      item.type === "custom")
  );
}

function renderContent(
  items: (SidebarContentItem | SidebarNavigationItem)[] | undefined,
  navigation: SidebarNavigationConfig | undefined,
) {
  if (!items?.length && !navigation?.items.length) return null;

  const out: React.ReactNode[] = [];

  if (navigation?.items.length) {
    const {
      items: navigationItems,
      ariaLabel,
      landmarkProps,
      ...menuProps
    } = navigation;
    out.push(
      <SidebarGroup key="primary-navigation">
        <SidebarGroupContent>
          <nav
            {...landmarkProps}
            aria-label={ariaLabel ?? landmarkProps?.["aria-label"]}
          >
            {renderNavItems(navigationItems, [0], menuProps)}
          </nav>
        </SidebarGroupContent>
      </SidebarGroup>,
    );
  }
  let pendingNav: SidebarNavigationItem[] = [];
  let pendingStart = 0;

  const flushNav = (keySeed: string) => {
    if (!pendingNav.length) return;
    out.push(
      <SidebarGroup key={`nav-${keySeed}`}>
        <SidebarGroupContent>
          {renderNavItems(pendingNav, [pendingStart])}
        </SidebarGroupContent>
      </SidebarGroup>,
    );
    pendingNav = [];
  };

  items?.forEach((item, idx) => {
    if (!isBlock(item)) {
      if (pendingNav.length === 0) pendingStart = idx;
      pendingNav.push(item);
      return;
    }

    flushNav(String(idx));

    const key = item.key ?? `${item.type}-${idx}`;

    if (item.type === "separator") {
      out.push(<SidebarSeparator key={key} />);
      return;
    }

    if (item.type === "custom") {
      out.push(<React.Fragment key={key}>{item.children}</React.Fragment>);
      return;
    }

    out.push(
      <SidebarGroup key={key}>
        {item.separator === "top" && <SidebarSeparator />}
        {item.label && <SidebarGroupLabel>{item.label}</SidebarGroupLabel>}
        {item.action && (
          <SidebarGroupAction
            aria-label={item.action.label}
            title={item.action.label}
            onClick={item.action.onClick}
          >
            {item.action.icon}
          </SidebarGroupAction>
        )}
        <SidebarGroupContent>
          {renderNavItems(item.items, [idx])}
        </SidebarGroupContent>
        {item.separator === "bottom" && <SidebarSeparator />}
      </SidebarGroup>,
    );
  });

  flushNav("end");

  return <SidebarContent>{out}</SidebarContent>;
}

/**
 * Root sidebar panel (desktop + mobile).
 *
 * @public
 */
export function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  position = "fixed",
  header,
  navigation,
  items,
  footer,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: SidebarProps) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
  const presentationMode = isMobile
    ? "mobile"
    : collapsible === "icon" && state === "collapsed"
      ? "icon"
      : "full";
  const { t } = useUiI18n();

  const renderFooter = (config: SidebarFooterConfig | React.ReactNode) => {
    if (config == null || config === false) return null;
    if (
      React.isValidElement(config) ||
      typeof config !== "object" ||
      Array.isArray(config)
    ) {
      return <SidebarFooter>{config}</SidebarFooter>;
    }

    const { action, user, children } = config as SidebarFooterConfig;

    return (
      <SidebarFooter>
        {action ? <SidebarAction {...action} /> : null}
        {user ? <SidebarUser {...user} /> : null}
        {children}
      </SidebarFooter>
    );
  };

  const sidebarContent = (
    <SidebarPresentationProvider
      mode={presentationMode}
      flyoutSide={side === "left" ? "right" : "left"}
    >
      {header && (
        <SidebarHeader icon={header.icon} label={header.label}>
          {header.children}
        </SidebarHeader>
      )}

      {renderContent(items, navigation)}

      {children /* optional: allow last-resort custom content */}

      {renderFooter(footer)}
    </SidebarPresentationProvider>
  );

  // Mobile: sheet overlay.
  if (isMobile && collapsible !== "none") {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side={side}
          data-slot="sidebar"
          data-sidebar="sidebar"
          data-mobile="true"
          className="pm-sidebar-sheet"
        >
          <SheetHeader className="pm-sidebar-mobile-title">
            <SheetTitle>{t("sidebar.title")}</SheetTitle>
            <SheetDescription>{t("sidebar.mobile")}</SheetDescription>
          </SheetHeader>
          <div className="pm-sidebar-mobile-inner">{sidebarContent}</div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop (collapsible)
  return (
    <aside
      className={cn("pm-sidebar-root peer", className)}
      data-state={collapsible === "none" ? "expanded" : state} // "expanded" | "collapsed"
      data-collapsible={collapsible} // "offcanvas" | "icon"
      data-variant={variant} // "sidebar" | "floating" | "inset"
      data-side={side} // "left" | "right"
      data-position={position} // "fixed" | "embedded"
      data-slot="sidebar"
      aria-label={ariaLabel ?? t("sidebar.title")}
      {...props}
    >
      <div data-slot="sidebar-gap" className="pm-sidebar-gap" />
      <div data-slot="sidebar-container" className="pm-sidebar-container">
        <div
          data-slot="sidebar-inner"
          data-sidebar="sidebar"
          className="pm-sidebar-inner"
        >
          {sidebarContent}
        </div>
      </div>
    </aside>
  );
}

export interface SidebarInsetProps extends React.ComponentProps<"main"> {}

/**
 * Main content area that sits next to the sidebar.
 *
 * @public
 */
export function SidebarInset({ className, ...props }: SidebarInsetProps) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn("pm-sidebar-inset", className)}
      {...props}
    />
  );
}

export interface SidebarRailProps extends React.ComponentProps<"button"> {}

export default Sidebar;
