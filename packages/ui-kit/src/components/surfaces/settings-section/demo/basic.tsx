import { SettingsSection, Switch } from "@plugmatica/ui-kit";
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
      <p role="status">Email notifications are {enabled ? "on" : "off"} (local preference).</p>
    </SettingsSection>
  );
}
