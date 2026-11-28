/** Sidebar trigger button. @category Navigation @sidebar 1 */

"use client";

import { PanelLeftIcon } from "lucide-react";
import { cn } from "../../../foundations/lib/cn";
import { useUiI18n } from "../../../i18n";
import { Button, type ButtonProps } from "../../ui/button/Button";
import { useSidebar } from "./SidebarProvider";

export interface SidebarTriggerProps extends Omit<
  ButtonProps,
  "children" | "leading" | "type"
> {}

/** Icon button that toggles the sidebar. @public */
export function SidebarTrigger({
  className,
  onClick,
  "aria-label": ariaLabel,
  ...props
}: SidebarTriggerProps) {
  const { toggleSidebar } = useSidebar();
  const { t } = useUiI18n();

  return (
    <Button
      type="button"
      data-slot="sidebar-trigger"
      data-sidebar="trigger"
      variant="text"
      leading={<PanelLeftIcon aria-hidden="true" />}
      aria-label={ariaLabel ?? t("sidebar.toggle")}
      className={cn("pm-sidebar-trigger", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      {...props}
    />
  );
}
