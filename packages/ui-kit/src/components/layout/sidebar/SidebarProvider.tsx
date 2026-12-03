/**
 * Plugmatica sidebar provider and context.
 *
 * @category Navigation
 * @sidebar 1
 */

"use client";

import * as React from "react";
import { cn } from "../../../foundations/lib/cn";

const SIDEBAR_KEYBOARD_SHORTCUT = "b";

type SidebarState = "expanded" | "collapsed";

export type SidebarContextProps = {
  state: SidebarState;
  open: boolean;
  setOpen: (open: boolean | ((open: boolean) => boolean)) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean | ((open: boolean) => boolean)) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

export function useSidebar(): SidebarContextProps {
  const ctx = React.useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return ctx;
}

function useIsMobile(breakpoint = 768): boolean {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const query = window.matchMedia(`(width < ${breakpoint}px)`);
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [breakpoint]);

  return isMobile;
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  /** Bound an embedded shell to a CSS height (numbers are CSS pixels). Omit for natural sizing. */
  height?: React.CSSProperties["height"];
  /** Initial open state used when the sidebar provider is uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled open state for the sidebar provider. */
  open?: boolean;
  /** Called when the sidebar provider open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Enable Ctrl/Cmd+B while focus is within this provider. */
  keyboardShortcut?: boolean;
}

/**
 * Top-level sidebar provider.
 *
 * @public
 */
export function SidebarProvider({
  height,
  style,
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  keyboardShortcut = true,
  onKeyDown,
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = React.useState(false);

  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const openRef = React.useRef(open);
  openRef.current = open;

  const setOpen = React.useCallback(
    (value: boolean | ((open: boolean) => boolean)) => {
      const next = typeof value === "function" ? value(openRef.current) : value;
      if (openProp === undefined) {
        openRef.current = next;
        _setOpen(next);
      }
      setOpenProp?.(next);
    },
    [openProp, setOpenProp],
  );

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile((prev) => !prev);
    } else {
      setOpen((prev) => !prev);
    }
  }, [isMobile, setOpen, setOpenMobile]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const target = event.target;
    if (
      keyboardShortcut &&
      !event.defaultPrevented &&
      !event.altKey &&
      !event.shiftKey &&
      !event.repeat &&
      target instanceof Element &&
      target.closest('[data-slot="sidebar-wrapper"]') === event.currentTarget &&
      !target.closest(
        'input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"])',
      ) &&
      event.key.toLowerCase() === SIDEBAR_KEYBOARD_SHORTCUT &&
      (event.metaKey || event.ctrlKey)
    ) {
      event.preventDefault();
      toggleSidebar();
    }
  };

  const state: SidebarState = open ? "expanded" : "collapsed";

  const value = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={value}>
      <div
        data-slot="sidebar-wrapper"
        className={cn("pm-sidebar-wrapper", className)}
        tabIndex={keyboardShortcut ? 0 : undefined}
        aria-keyshortcuts={keyboardShortcut ? "Control+B Meta+B" : undefined}
        {...props}
        data-bounded={height != null ? "" : undefined}
        style={height == null ? style : { height, ...style }}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}
