import {
  Button,
  Icons,
  Sidebar,
  SidebarInset,
  SidebarProvider,
} from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [variant, setVariant] = React.useState<
    "sidebar" | "floating" | "inset"
  >("sidebar");
  const [selected, setSelected] = React.useState("Overview");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/20">
        <span className="text-sm font-medium" id="sidebar-variant-label">Switch variant:</span>
        <div className="flex gap-2">
          {(["sidebar", "floating", "inset"] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={variant === v ? "solid" : "outlined"}
              color={variant === v ? "primary" : "default"}
              aria-pressed={variant === v}
              aria-describedby="sidebar-variant-label"
              onClick={() => setVariant(v)}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="border rounded-xl overflow-hidden h-[400px] relative">
        <SidebarProvider className="h-full">
          <Sidebar
            position="embedded"
            variant={variant}
            collapsible="none"
            header={{
              label: <span className="font-bold">Variant: {variant}</span>,
            }}
            items={[
              {
                id: "overview",
                label: "Overview",
                icon: <Icons.Home />,
                isActive: selected === "Overview",
                onClick: () => setSelected("Overview"),
              },
              {
                id: "analytics",
                label: "Analytics",
                isActive: selected === "Analytics",
                onClick: () => setSelected("Analytics"),
                icon: <Icons.LayoutDashboard />,
              },
              {
                id: "configuration",
                label: "Configuration",
                isActive: selected === "Configuration",
                onClick: () => setSelected("Configuration"),
                icon: <Icons.Settings />,
              },
            ]}
          />
          <SidebarInset>
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4 capitalize">
                {variant} Mode
              </h2>
              <p role="status" className="text-sm">Selected navigation: {selected}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The {variant} variant changes the outer visual style of the
                sidebar. Sidebar is traditional, Floating adds margins and
                shadow, and Inset blends into the main content area with rounded
                corners.
              </p>
            </div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </div>
  );
};

export default App;
