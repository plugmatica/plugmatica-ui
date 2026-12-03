import { SettingsSection, Switch, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function SettingsSectionBasicDemo() {
  const [enabled, setEnabled] = useState(true);
  return (
    <SettingsSection
      extension="notifications.email"
      title="Email notifications"
    >
      <Switch
        checked={enabled}
        onCheckedChange={setEnabled}
        aria-label="Email notifications"
      />
      <Typography.Text as="p" role="status">
        Email notifications are {enabled ? "on" : "off"} (local preference).
      </Typography.Text>
    </SettingsSection>
  );
}
