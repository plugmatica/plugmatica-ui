import {
  Stack,
  Typography,
  Card,
  Page,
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
    <Stack gap="lg">
      <Card variant="outline">
        <Stack gap="sm">
          <Typography.Text size="sm" weight="medium" id="sidebar-variant-label">
            Switch variant:
          </Typography.Text>
          <Stack direction="row" gap="sm" wrap>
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
          </Stack>
        </Stack>
      </Card>

      <Card variant="outline" contentInset="none">
        <SidebarProvider height={400}>
          <Sidebar
            position="embedded"
            variant={variant}
            collapsible="none"
            header={{
              label: `Variant: ${variant}`,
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
            <Page>
              <Typography.Text as="h2" size="xl" weight="bold">
                {variant} Mode
              </Typography.Text>
              <Typography.Text as="p" role="status" size="sm">
                Selected navigation: {selected}
              </Typography.Text>
              <Typography.Text as="p" size="sm" color="muted">
                The {variant} variant changes the outer visual style of the
                sidebar. Sidebar is traditional, Floating adds margins and
                shadow, and Inset blends into the main content area with rounded
                corners.
              </Typography.Text>
            </Page>
          </SidebarInset>
        </SidebarProvider>
      </Card>
    </Stack>
  );
};

export default App;
