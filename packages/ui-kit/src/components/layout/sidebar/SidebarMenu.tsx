import type * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import {
  NavMenu,
  NavMenuItem,
  type NavMenuItemProps,
  type NavMenuProps,
} from "../../navigation/nav-menu/index";
import { useSidebarPresentation } from "./SidebarPresentationContext";

/** Sidebar menu root – delegates navigation behaviour to {@link NavMenu}. @public */
export interface SidebarMenuProps extends NavMenuProps {}

export function SidebarMenu({
  className,
  display,
  flyoutSide,
  ...props
}: SidebarMenuProps) {
  const presentation = useSidebarPresentation();

  return (
    <NavMenu
      data-slot="sidebar-menu"
      data-sidebar="menu"
      display={display ?? presentation.navDisplay}
      flyoutSide={flyoutSide ?? presentation.flyoutSide}
      className={cn("pm-sidebar-menu", className)}
      {...props}
    />
  );
}

export interface SidebarMenuButtonProps extends NavMenuItemProps {
  /** Accessible tooltip content shown for the collapsed sidebar item. */
  tooltipLabel?: React.ReactNode;
}

/**
 * Sidebar-compatible composed item.
 *
 * Navigation semantics and icon/full presentation are owned by NavMenu; this
 * wrapper remains for composed Sidebar APIs and optional tooltip-label override.
 * @public
 */
export function SidebarMenuButton({
  tooltipLabel,
  label,
  className,
  tooltip,
  tooltipSide,
  ...props
}: SidebarMenuButtonProps) {
  const { navDisplay, flyoutSide } = useSidebarPresentation();

  return (
    <NavMenuItem
      {...props}
      label={label}
      tooltip={navDisplay === "icon" ? (tooltipLabel ?? tooltip) : tooltip}
      tooltipSide={
        tooltipSide ?? (navDisplay === "icon" ? flyoutSide : "right")
      }
      className={cn("pm-sidebar-menu-item", className)}
    />
  );
}
