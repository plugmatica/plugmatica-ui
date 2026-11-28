import {
  Button,
  Icons,
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [collapsible, setCollapsible] = React.useState<
    "offcanvas" | "icon" | "none"
  >("icon");
  const [selected, setSelected] = React.useState("Home");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/20">
        <span className="text-sm font-medium">Collapsible Mode:</span>
        <div className="flex gap-2">
          {(["offcanvas", "icon", "none"] as const).map((c) => (
            <Button
              key={c}
              size="sm"
              variant={collapsible === c ? "solid" : "outlined"}
              color={collapsible === c ? "primary" : "default"}
              aria-pressed={collapsible === c}
              onClick={() => setCollapsible(c)}
            >
              {c === "none"
                ? "None"
                : c === "icon"
                  ? "Rail (Icon)"
                  : "Off-canvas"}
            </Button>
          ))}
        </div>
      </div>

      <div className="border rounded-xl overflow-hidden h-[400px] relative">
        <SidebarProvider className="h-full">
          <Sidebar
            position="embedded"
            collapsible={collapsible}
            variant="sidebar"
            header={{
              label: (
                <span className="font-bold truncate">
                  Behavior: {collapsible}
                </span>
              ),
            }}
            items={[
              { id: "home", label: "Home", icon: <Icons.Home />, isActive: selected === "Home", onClick: () => setSelected("Home") },
              { id: "dashboard", label: "Dashboard", icon: <Icons.LayoutDashboard />, isActive: selected === "Dashboard", onClick: () => setSelected("Dashboard") },
              { id: "settings", label: "Settings", icon: <Icons.Settings />, isActive: selected === "Settings", onClick: () => setSelected("Settings") },
            ]}
            footer={{
              user: {
                name: "Jane Doe",
                email: "jane@example.com",
              },
            }}
          />
          <SidebarInset>
            <div className="flex items-center gap-2 border-b px-4 py-2">
              {collapsible !== "none" && <SidebarTrigger />}
              <span className="text-sm text-muted-foreground italic">
                {collapsible === "none" ? "This mode cannot be collapsed" : "Use trigger or Ctrl/Cmd+B"}
              </span>
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Collapsible Logic</h2>
              <p role="status" aria-live="polite" className="mb-3 text-sm">Selected: {selected}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                <strong>Icon (Rail):</strong> Collapses to a narrow strip
                showing only icons.
                <br />
                <strong>Off-canvas:</strong> Completely hides the sidebar.
                <br />
                <strong>None:</strong> Sidebar is fixed and cannot be collapsed.
                <br />
                The user footer follows the same presentation state: identity
                details in full mode, avatar/initials in the icon rail.
              </p>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </div>
  );
};

export default App;
