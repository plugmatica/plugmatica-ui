import {
  Stack,
  Typography,
  Card,
  Page,
  Separator,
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
    <Stack gap="lg">
      <Card variant="outline">
        <Stack gap="sm">
          <Typography.Text size="sm" weight="medium">
            Collapsible Mode:
          </Typography.Text>
          <Stack direction="row" wrap gap="sm">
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
          </Stack>
        </Stack>
      </Card>

      <Card variant="outline" contentInset="none">
        <SidebarProvider height={400} keyboardShortcut={collapsible !== "none"}>
          <Sidebar
            position="embedded"
            collapsible={collapsible}
            variant="sidebar"
            header={{
              label: (
                <Typography.Text weight="bold" truncate>
                  Behavior: {collapsible}
                </Typography.Text>
              ),
            }}
            items={[
              {
                id: "home",
                label: "Home",
                icon: <Icons.Home />,
                isActive: selected === "Home",
                onClick: () => setSelected("Home"),
              },
              {
                id: "dashboard",
                label: "Dashboard",
                icon: <Icons.LayoutDashboard />,
                isActive: selected === "Dashboard",
                onClick: () => setSelected("Dashboard"),
              },
              {
                id: "settings",
                label: "Settings",
                icon: <Icons.Settings />,
                isActive: selected === "Settings",
                onClick: () => setSelected("Settings"),
              },
            ]}
            footer={{
              user: {
                name: "Jane Doe",
                email: "jane@example.com",
              },
            }}
          />
          <SidebarInset>
            <Stack direction="row" align="center" padding="sm" gap="sm">
              {collapsible !== "none" && <SidebarTrigger />}
              <Typography.Text size="sm" color="muted" italic>
                {collapsible === "none"
                  ? "This mode cannot be collapsed"
                  : "Focus the trigger or preview, then press Ctrl/Cmd+B"}
              </Typography.Text>
            </Stack>
            <Separator />
            <Page>
              <Typography.Text as="h2" size="xl" weight="bold">
                Collapsible Logic
              </Typography.Text>
              <Typography.Text
                as="p"
                role="status"
                aria-live="polite"
                size="sm"
              >
                Selected: {selected}
              </Typography.Text>
              <Stack gap="xs">
                <Typography.Text size="sm" color="muted">
                  Icon (Rail): Collapses to a narrow strip showing only icons.
                </Typography.Text>
                <Typography.Text size="sm" color="muted">
                  Off-canvas: Completely hides the sidebar.
                </Typography.Text>
                <Typography.Text size="sm" color="muted">
                  None: Sidebar is fixed and cannot be collapsed.
                </Typography.Text>
                <Typography.Text size="sm" color="muted">
                  The user footer follows the same presentation state: identity
                  details in full mode, avatar/initials in the icon rail.
                </Typography.Text>
              </Stack>
            </Page>
          </SidebarInset>
        </SidebarProvider>
      </Card>
    </Stack>
  );
};

export default App;
