/** Props-first navigation: an action-only leaf, active state, a badge, and a disclosure. */
import {
  Stack,
  Typography,
  Card,
  Icons,
  NavMenu,
  type NavMenuItemData,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function BasicNavMenuDemo() {
  const [active, setActive] = React.useState("dashboard");
  const [lastSelection, setLastSelection] = React.useState("Dashboard");
  const activate = (id: string) => () => setActive(id);
  const items: NavMenuItemData[] = [
    {
      id: "home",
      label: "Home",
      icon: <Icons.Home aria-hidden="true" />,
      isActive: active === "home",
      onClick: activate("home"),
    },
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <Icons.LayoutDashboard aria-hidden="true" />,
      badge: 3,
      isActive: active === "dashboard",
      onClick: activate("dashboard"),
    },
    {
      id: "projects",
      label: "Projects",
      icon: <Icons.Folder aria-hidden="true" />,
      defaultOpen: true,
      children: [
        {
          id: "projects/all",
          label: "All projects",
          isActive: active === "projects/all",
          onClick: activate("projects/all"),
        },
        {
          id: "projects/recent",
          label: "Recent projects",
          isActive: active === "projects/recent",
          onClick: activate("projects/recent"),
        },
      ],
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Icons.Settings aria-hidden="true" />,
      isActive: active === "settings",
      onClick: activate("settings"),
    },
  ];

  return (
    <Stack width={320}>
      <Card variant="outline">
        <Stack gap="md">
          <Stack role="navigation" aria-label="Workspace navigation" gap="sm">
            <Typography.Text as="p" size="sm" color="muted">
              Workspace navigation
            </Typography.Text>
            <NavMenu
              items={items}
              footerItems={[
                {
                  id: "help",
                  label: "Help",
                  isActive: active === "help",
                  onClick: activate("help"),
                },
              ]}
              onItemSelect={(item) => setLastSelection(String(item.label))}
              onFooterItemSelect={(item) =>
                setLastSelection(String(item.label))
              }
            />
          </Stack>
          <Typography.Text as="p" aria-live="polite" size="sm" color="muted">
            Selected:{" "}
            <Typography.Text weight="semibold" size="sm">
              {lastSelection}
            </Typography.Text>
          </Typography.Text>
        </Stack>
      </Card>
    </Stack>
  );
}
