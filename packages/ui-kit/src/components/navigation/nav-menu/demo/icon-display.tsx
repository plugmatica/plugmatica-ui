/** Icon mode, initials fallback, nested flyout and switchable full layout. */
import { Button, Icons, NavMenu, TooltipProvider, type NavMenuItemData } from "@plugmatica/ui-kit";
import * as React from "react";

export default function IconDisplayDemo() {
  const [display, setDisplay] = React.useState<"full" | "icon">("icon");
  const [active, setActive] = React.useState("overview");
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const activate = (id: string) => () => setActive(id);
  const items: NavMenuItemData[] = [
    { id: "overview", label: "Overview", icon: <Icons.Home aria-hidden="true" />, isActive: active === "overview", onClick: activate("overview") },
    { id: "analytics", label: "Analytics", icon: <Icons.LayoutDashboard aria-hidden="true" />, isActive: active === "analytics", onClick: activate("analytics") },
    { id: "manage-account", label: "Manage account", isActive: active === "manage-account", onClick: activate("manage-account") },
    {
      id: "settings", label: "Settings", icon: <Icons.Settings aria-hidden="true" />,
      open: settingsOpen, onOpenChange: setSettingsOpen,
      children: [
        { id: "profile", label: "Profile", isActive: active === "profile", onClick: activate("profile") },
        {
          id: "security", label: "Security", defaultOpen: true,
          children: [
            { id: "authentication", label: "Authentication", isActive: active === "authentication", onClick: activate("authentication") },
            { id: "sessions", label: "Sessions", isActive: active === "sessions", onClick: activate("sessions") },
          ],
        },
      ],
    },
  ];

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-4">
        <div className="flex gap-2" role="group" aria-label="Navigation presentation">
          <Button size="sm" variant={display === "full" ? "solid" : "outlined"} aria-pressed={display === "full"} onClick={() => setDisplay("full")}>Full</Button>
          <Button size="sm" variant={display === "icon" ? "solid" : "outlined"} aria-pressed={display === "icon"} onClick={() => setDisplay("icon")}>Icon</Button>
        </div>
        <div style={{ width: display === "icon" ? "var(--pm-sidebar-width-icon)" : "var(--pm-sidebar-width)" }}>
          <nav aria-label="Compact workspace navigation">
            <NavMenu items={items} display={display} />
          </nav>
        </div>
        <p aria-live="polite" className="text-sm text-muted-foreground">Current: <strong className="text-foreground">{active}</strong></p>
      </div>
    </TooltipProvider>
  );
}
