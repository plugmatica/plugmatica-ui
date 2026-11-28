/** Native links and an optional host navigator. This demo simulates routing locally. */
import { NavMenu, UiNavigationProvider, type NavMenuItemData } from "@plugmatica/ui-kit";
import { BookOpen, LayoutDashboard, Settings } from "lucide-react";
import * as React from "react";

export default function NavMenuLinksDemo() {
  const [route, setRoute] = React.useState("/demo/overview");
  const [lastActivated, setLastActivated] = React.useState("Overview");
  const items: NavMenuItemData[] = [
    { id: "overview", label: "Overview", href: "/demo/overview", icon: <LayoutDashboard aria-hidden="true" />, isActive: route === "/demo/overview" },
    { id: "docs", label: "Documentation", href: "/demo/documentation", icon: <BookOpen aria-hidden="true" />, isActive: route === "/demo/documentation" },
    { id: "settings", label: "Settings", href: "/demo/settings", icon: <Settings aria-hidden="true" />, isActive: route === "/demo/settings" },
    { id: "details", label: "Jump to details", href: "#nav-menu-links-details", icon: <BookOpen aria-hidden="true" /> },
    { id: "top", label: "Back to top", href: "#", icon: <BookOpen aria-hidden="true" /> },
  ];

  return (
    <UiNavigationProvider navigate={(to) => setRoute(to)}>
      <div className="max-w-sm rounded-lg border border-border bg-card p-3 text-card-foreground">
        <nav aria-label="Workspace destinations">
          <NavMenu items={items} onItemSelect={(item) => setLastActivated(String(item.label))} />
        </nav>
        <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">
          Simulated route: <code className="text-foreground">{route}</code>
        </p>
        <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
          Last activated: <strong className="text-foreground">{lastActivated}</strong>
        </p>
        <p id="nav-menu-links-details" className="mt-3 text-xs text-muted-foreground">
          Details anchor — the last link jumps here without invoking the simulated router.
        </p>
      </div>
    </UiNavigationProvider>
  );
}
