"use client";

import * as React from "react";
import type { NavMenuDisplay } from "../../navigation/nav-menu";

/** Sidebar presentation understood by Sidebar-aware primitives. @internal */
export type SidebarPresentationMode = "full" | "icon" | "mobile";

type SidebarPresentation = {
  mode: SidebarPresentationMode;
  navDisplay: NavMenuDisplay;
  flyoutSide: "left" | "right";
};

const SidebarPresentationContext = React.createContext<SidebarPresentation>({
  mode: "full",
  navDisplay: "full",
  flyoutSide: "right",
});

export function SidebarPresentationProvider({
  mode,
  flyoutSide,
  children,
}: {
  mode: SidebarPresentationMode;
  flyoutSide: "left" | "right";
  children: React.ReactNode;
}) {
  const navDisplay: NavMenuDisplay = mode === "icon" ? "icon" : "full";
  const value = React.useMemo(
    () => ({ mode, navDisplay, flyoutSide }),
    [mode, navDisplay, flyoutSide],
  );

  return (
    <SidebarPresentationContext.Provider value={value}>
      {children}
    </SidebarPresentationContext.Provider>
  );
}

export function useSidebarPresentation() {
  return React.useContext(SidebarPresentationContext);
}
