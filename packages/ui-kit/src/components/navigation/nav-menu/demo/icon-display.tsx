/** Icon mode, initials fallback, nested flyout and switchable full layout. */
import {
  Stack,
  Typography,
  Button,
  Icons,
  NavMenu,
  TooltipProvider,
  type NavMenuItemData,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function IconDisplayDemo() {
  const [display, setDisplay] = React.useState<"full" | "icon">("icon");
  const [active, setActive] = React.useState("overview");
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const activate = (id: string) => () => setActive(id);
  const items: NavMenuItemData[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <Icons.Home aria-hidden="true" />,
      isActive: active === "overview",
      onClick: activate("overview"),
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: <Icons.LayoutDashboard aria-hidden="true" />,
      isActive: active === "analytics",
      onClick: activate("analytics"),
    },
    {
      id: "manage-account",
      label: "Manage account",
      isActive: active === "manage-account",
      onClick: activate("manage-account"),
    },
    {
      id: "settings",
      label: "Settings",
      icon: <Icons.Settings aria-hidden="true" />,
      open: settingsOpen,
      onOpenChange: setSettingsOpen,
      children: [
        {
          id: "profile",
          label: "Profile",
          isActive: active === "profile",
          onClick: activate("profile"),
        },
        {
          id: "security",
          label: "Security",
          defaultOpen: true,
          children: [
            {
              id: "authentication",
              label: "Authentication",
              isActive: active === "authentication",
              onClick: activate("authentication"),
            },
            {
              id: "sessions",
              label: "Sessions",
              isActive: active === "sessions",
              onClick: activate("sessions"),
            },
          ],
        },
      ],
    },
  ];

  return (
    <TooltipProvider>
      <Stack gap="lg">
        <Stack
          direction="row"
          gap="sm"
          role="group"
          aria-label="Navigation presentation"
        >
          <Button
            size="sm"
            variant={display === "full" ? "solid" : "outlined"}
            aria-pressed={display === "full"}
            onClick={() => setDisplay("full")}
          >
            Full
          </Button>
          <Button
            size="sm"
            variant={display === "icon" ? "solid" : "outlined"}
            aria-pressed={display === "icon"}
            onClick={() => setDisplay("icon")}
          >
            Icon
          </Button>
        </Stack>
        <Stack
          width={
            display === "icon"
              ? "var(--pm-sidebar-width-icon)"
              : "var(--pm-sidebar-width)"
          }
        >
          <Stack role="navigation" aria-label="Compact workspace navigation">
            <NavMenu items={items} display={display} />
          </Stack>
        </Stack>
        <Typography.Text as="p" aria-live="polite" size="sm" color="muted">
          Current:{" "}
          <Typography.Text weight="semibold" size="sm">
            {active}
          </Typography.Text>
        </Typography.Text>
      </Stack>
    </TooltipProvider>
  );
}
