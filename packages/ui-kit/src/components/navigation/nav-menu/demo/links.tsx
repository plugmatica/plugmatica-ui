/** Native links and an optional host navigator. This demo simulates routing locally. */
import {
  Stack,
  Typography,
  Card,
  Icon,
  NavMenu,
  UiNavigationProvider,
  type NavMenuItemData,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function NavMenuLinksDemo() {
  const [route, setRoute] = React.useState("/demo/overview");
  const [lastActivated, setLastActivated] = React.useState("Overview");
  const items: NavMenuItemData[] = [
    {
      id: "overview",
      label: "Overview",
      href: "/demo/overview",
      icon: <Icon name="LayoutDashboard" />,
      isActive: route === "/demo/overview",
    },
    {
      id: "docs",
      label: "Documentation",
      href: "/demo/documentation",
      icon: <Icon name="BookOpen" />,
      isActive: route === "/demo/documentation",
    },
    {
      id: "settings",
      label: "Settings",
      href: "/demo/settings",
      icon: <Icon name="Settings" />,
      isActive: route === "/demo/settings",
    },
    {
      id: "details",
      label: "Jump to details",
      href: "#nav-menu-links-details",
      icon: <Icon name="BookOpen" />,
    },
    {
      id: "top",
      label: "Back to top",
      href: "#",
      icon: <Icon name="BookOpen" />,
    },
  ];

  return (
    <UiNavigationProvider navigate={(to) => setRoute(to)}>
      <Stack width={384}>
        <Card variant="outline">
          <Stack gap="md">
            <Stack role="navigation" aria-label="Workspace destinations">
              <NavMenu
                items={items}
                onItemSelect={(item) => setLastActivated(String(item.label))}
              />
            </Stack>
            <Typography.Text as="p" aria-live="polite" size="sm" color="muted">
              Simulated route:{" "}
              <Typography.Text weight="medium" size="sm">
                {route}
              </Typography.Text>
            </Typography.Text>
            <Typography.Text as="p" aria-live="polite" size="sm" color="muted">
              Last activated:{" "}
              <Typography.Text weight="semibold" size="sm">
                {lastActivated}
              </Typography.Text>
            </Typography.Text>
            <Typography.Text
              as="p"
              id="nav-menu-links-details"
              size="sm"
              color="muted"
            >
              Details anchor — the last link jumps here without invoking the
              simulated router.
            </Typography.Text>
          </Stack>
        </Card>
      </Stack>
    </UiNavigationProvider>
  );
}
