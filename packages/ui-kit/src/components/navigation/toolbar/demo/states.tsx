import { Toolbar } from "@plugmatica/ui-kit";
import { Bell, Lock, Pin } from "lucide-react";
import * as React from "react";

export default function ToolbarStatesDemo() {
  const [pinned, setPinned] = React.useState(false);
  const [notificationCount, setNotificationCount] = React.useState(0);

  return (
    <div className="w-full space-y-3">
      <Toolbar
        aria-label="Record actions and availability"
        items={[
          { type: "action", key: "notify", label: "Notify", icon: <Bell className="size-4" aria-hidden="true" /> },
          { type: "separator", key: "notify-state-separator" },
          { type: "toggle", key: "pin", label: "Pin", icon: <Pin className="size-4" aria-hidden="true" />, pressed: pinned },
          { type: "action", key: "locked", label: "Locked (unavailable)", icon: <Lock className="size-4" aria-hidden="true" />, disabled: true },
        ]}
        onAction={(action) => {
          if (action.key === "notify") setNotificationCount((count) => count + 1);
        }}
        onToggleChange={(item, pressed) => {
          if (item.key === "pin") setPinned(pressed);
        }}
      />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {pinned ? "Record pinned" : "Record not pinned"}; local notifications: {notificationCount}. Locked is disabled.
      </p>
    </div>
  );
}
