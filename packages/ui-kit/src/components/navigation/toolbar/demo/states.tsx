import { Stack, Typography, Icon, Toolbar } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ToolbarStatesDemo() {
  const [pinned, setPinned] = React.useState(false);
  const [notificationCount, setNotificationCount] = React.useState(0);

  return (
    <Stack gap="md">
      <Toolbar
        aria-label="Record actions and availability"
        items={[
          {
            type: "action",
            key: "notify",
            label: "Notify",
            icon: <Icon name="Bell" />,
          },
          { type: "separator", key: "notify-state-separator" },
          {
            type: "toggle",
            key: "pin",
            label: "Pin",
            icon: <Icon name="Pin" />,
            pressed: pinned,
          },
          {
            type: "action",
            key: "locked",
            label: "Locked (unavailable)",
            icon: <Icon name="Lock" />,
            disabled: true,
          },
        ]}
        onAction={(action) => {
          if (action.key === "notify")
            setNotificationCount((count) => count + 1);
        }}
        onToggleChange={(item, pressed) => {
          if (item.key === "pin") setPinned(pressed);
        }}
      />
      <Typography.Text
        as="p"
        role="status"
        aria-live="polite"
        size="sm"
        color="muted"
      >
        {pinned ? "Record pinned" : "Record not pinned"}; local notifications:{" "}
        {notificationCount}. Locked is disabled.
      </Typography.Text>
    </Stack>
  );
}
