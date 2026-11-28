/** Props-first navigation: an action-only leaf, active state, a badge, and a disclosure. */
import { Icons, NavMenu, type NavMenuItemData } from "@plugmatica/ui-kit";
import * as React from "react";

export default function BasicNavMenuDemo() {
  const [active, setActive] = React.useState("dashboard");
  const [lastSelection, setLastSelection] = React.useState("Dashboard");
  const activate = (id: string) => () => setActive(id);
  const items: NavMenuItemData[] = [
    { id: "home", label: "Home", icon: <Icons.Home aria-hidden="true" />, isActive: active === "home", onClick: activate("home") },
    { id: "dashboard", label: "Dashboard", icon: <Icons.LayoutDashboard aria-hidden="true" />, badge: 3, isActive: active === "dashboard", onClick: activate("dashboard") },
    {
      id: "projects", label: "Projects", icon: <Icons.Folder aria-hidden="true" />, defaultOpen: true,
      children: [
        { id: "projects/all", label: "All projects", isActive: active === "projects/all", onClick: activate("projects/all") },
        { id: "projects/recent", label: "Recent projects", isActive: active === "projects/recent", onClick: activate("projects/recent") },
      ],
    },
    { id: "settings", label: "Settings", icon: <Icons.Settings aria-hidden="true" />, isActive: active === "settings", onClick: activate("settings") },
  ];

  return (
    <div className="max-w-xs rounded-lg border border-border bg-card p-3 text-card-foreground">
      <nav aria-label="Workspace navigation">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Workspace navigation</p>
        <NavMenu
          items={items}
          footerItems={[{ id: "help", label: "Help", isActive: active === "help", onClick: activate("help") }]}
          onItemSelect={(item) => setLastSelection(String(item.label))}
          onFooterItemSelect={(item) => setLastSelection(String(item.label))}
        />
      </nav>
      <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
        Selected: <strong className="text-foreground">{lastSelection}</strong>
      </p>
    </div>
  );
}
