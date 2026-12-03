/**
 * Sidebar structural sections: header, footer, content, groups.
 *
 * @category Navigation
 * @sidebar 1
 */

"use client";

import type * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { Input, type InputProps } from "../../ui/input/index";
import { Separator, type SeparatorProps } from "../../ui/separator/index";

export interface SidebarHeaderProps
  extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  label?: React.ReactNode;
}

export function SidebarHeader({
  icon,
  label,
  className,
  children,
  ...props
}: SidebarHeaderProps) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      data-has-icon={icon ? "true" : "false"}
      className={cn("pm-sidebar-header", className)}
      {...props}
    >
      {(icon || label) && (
        <div className="pm-sidebar-header-row">
          {icon && <span className="pm-sidebar-brand-icon">{icon}</span>}
          {label && <span className="pm-sidebar-brand">{label}</span>}
        </div>
      )}

      {children}
    </div>
  );
}

export interface SidebarFooterProps extends React.ComponentProps<"div"> {}

/**
 * Sidebar footer area.
 *
 * @public
 */
export function SidebarFooter({ className, ...props }: SidebarFooterProps) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("pm-sidebar-footer", className)}
      {...props}
    />
  );
}

export interface SidebarContentProps extends React.ComponentProps<"div"> {}

/**
 * Scrollable sidebar content area.
 *
 * @public
 */
export function SidebarContent({ className, ...props }: SidebarContentProps) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn("pm-sidebar-content", className)}
      {...props}
    />
  );
}

export interface SidebarSeparatorProps extends SeparatorProps {}

/**
 * Horizontal separator within the sidebar.
 *
 * @public
 */
export function SidebarSeparator({
  className,
  ...props
}: SidebarSeparatorProps) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("pm-sidebar-separator", className)}
      {...props}
    />
  );
}

export interface SidebarInputProps extends InputProps {}

/**
 * Input styled for sidebar (commonly used for search).
 *
 * Hidden automatically in rail (icon) mode.
 *
 * @public
 */
export function SidebarInput({ className, ...props }: SidebarInputProps) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("pm-sidebar-input", className)}
      {...props}
    />
  );
}

export interface SidebarGroupProps extends React.ComponentProps<"div"> {}

/**
 * Wrapper for a logical group of sidebar items.
 *
 * @public
 */
export function SidebarGroup({ className, ...props }: SidebarGroupProps) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("pm-sidebar-group", className)}
      {...props}
    />
  );
}

export interface SidebarGroupLabelProps extends React.ComponentProps<"div"> {}

/**
 * Label for a group of sidebar items.
 *
 * @public
 */
export function SidebarGroupLabel({
  className,
  ...props
}: SidebarGroupLabelProps) {
  return (
    <div
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn("pm-sidebar-group-label", className)}
      {...props}
    />
  );
}

export interface SidebarGroupActionProps
  extends React.ComponentProps<"button"> {}

/**
 * Optional action button in the top-right of a group header
 * (e.g. a plus icon).
 *
 * @public
 */
export function SidebarGroupAction({
  className,
  ...props
}: SidebarGroupActionProps) {
  return (
    <button
      type="button"
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn("pm-sidebar-group-action", className)}
      {...props}
    />
  );
}

export interface SidebarGroupContentProps extends React.ComponentProps<"div"> {}

/**
 * Content for a group (typically a menu).
 *
 * @public
 */
export function SidebarGroupContent({
  className,
  ...props
}: SidebarGroupContentProps) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("pm-sidebar-group-content", className)}
      {...props}
    />
  );
}
