"use client";

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";
import { Avatar, getInitials } from "../../ui/avatar/index";
import { ButtonPrimitive } from "../../ui/button/Button";
import { Tooltip } from "../../ui/tooltip/index";
import { useSidebarPresentation } from "./SidebarPresentationContext";

/** Props for a Sidebar-aware footer action. @public */
export interface SidebarActionProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "color"
  > {
  /** Full action label. Also supplies the accessible name in rail mode. */
  label: string;
  /** Optional action icon. Rail mode prefers this over generated initials. */
  icon?: React.ReactNode;
}

/**
 * Footer action that adapts automatically to Sidebar presentation.
 *
 * Full/mobile presentation renders the full label. Icon presentation renders
 * the supplied icon or generated initials when no icon is available.
 * @public
 */
export function SidebarAction({
  label,
  icon,
  className,
  "aria-label": ariaLabel,
  ...props
}: SidebarActionProps) {
  const { mode, flyoutSide } = useSidebarPresentation();
  const isRail = mode === "icon";
  const compactContent = icon ?? getInitials(label);

  const control = (
    <ButtonPrimitive
      {...props}
      variant="outlined"
      size="sm"
      aria-label={ariaLabel ?? label}
      data-slot="sidebar-action"
      data-sidebar="action"
      data-presentation={mode}
      className={cn("pm-sidebar-action", className)}
      leading={!isRail ? icon : undefined}
    >
      {isRail ? (
        <span className="pm-sidebar-action-compact" aria-hidden="true">
          {compactContent}
        </span>
      ) : (
        label
      )}
    </ButtonPrimitive>
  );

  return isRail ? (
    <Tooltip content={label} side={flyoutSide}>
      {control}
    </Tooltip>
  ) : (
    control
  );
}

/** Props for the Sidebar user/account footer primitive. @public */
export interface SidebarUserProps {
  /** User display name. */
  name: string;
  /** Optional secondary identity text, typically an email address. */
  email?: string;
  /** Optional avatar image URL. */
  avatar?: string;
  /** Optional avatar fallback. Defaults to initials generated from `name`. */
  fallback?: React.ReactNode;
  /** Optional click handler. When supplied, the user block renders as a button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Disables the interactive user button. Ignored when `onClick` is omitted. */
  disabled?: boolean;
  /** Optional additional class name. */
  className?: string;
  /** Optional accessible name override. */
  "aria-label"?: string;
}

/**
 * Sidebar-aware user/account block.
 *
 * Full/mobile presentation shows avatar, name and optional secondary text.
 * Icon presentation keeps only the avatar; a missing image falls back to the
 * same initials helper used by Avatar elsewhere in the UI Kit.
 * @public
 */
export function SidebarUser({
  name,
  email,
  avatar,
  fallback,
  onClick,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}: SidebarUserProps) {
  const { mode, flyoutSide } = useSidebarPresentation();
  const isRail = mode === "icon";
  const avatarNode = (
    <Avatar
      src={avatar}
      alt=""
      fallback={fallback ?? getInitials(name)}
      size="sm"
      className="pm-sidebar-user-avatar"
    />
  );

  const contents = (
    <>
      {avatarNode}
      {!isRail ? (
        <span className="pm-sidebar-user-copy">
          <span className="pm-sidebar-user-name">{name}</span>
          {email ? (
            <span className="pm-sidebar-user-email">{email}</span>
          ) : null}
        </span>
      ) : (
        <span className="sr-only">
          {name}
          {email ? ` ${email}` : ""}
        </span>
      )}
    </>
  );

  const shared = {
    "data-slot": "sidebar-user",
    "data-sidebar": "user",
    "data-presentation": mode,
    className: cn("pm-sidebar-user", className),
  } as const;

  const control = onClick ? (
    <button
      type="button"
      {...shared}
      aria-label={ariaLabel ?? name}
      disabled={disabled}
      onClick={onClick}
    >
      {contents}
    </button>
  ) : (
    <div {...shared}>{contents}</div>
  );

  return isRail ? (
    <Tooltip content={email ? `${name} — ${email}` : name} side={flyoutSide}>
      {control}
    </Tooltip>
  ) : (
    control
  );
}
