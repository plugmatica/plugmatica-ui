import { Button, SettingsSection, Switch } from "@plugmatica/ui-kit";
import { useState } from "react";
export default function SettingsSectionNarrowDemo() {
  const [enabled, setEnabled] = useState(true);
  const [saved, setSaved] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [width, setWidth] = useState(300);
  return (
    <div className="space-y-3">
      <Button variant="outlined" size="sm" onClick={() => setWidth((value) => value === 300 ? 520 : 300)}>
        Show {width === 300 ? "wide" : "narrow"} container
      </Button>
      <p role="status">Local preview width: {width}px. At narrow widths action labels wrap without horizontal overflow.</p>
      <div style={{ width, maxWidth: "100%" }}>
      <SettingsSection
        title="Notification and automation preferences"
        description="Long descriptions and actions wrap inside a narrow plugin area."
        dirty={enabled !== saved}
        actions={[
          { key: "advanced", label: "Advanced notification settings", variant: "outlined" },
          { key: "reset" },
          { key: "save" },
        ]}
        onAction={({ key }) => {
          if (key === "advanced") setExpanded((value) => !value);
        }}
        onSave={() => setSaved(enabled)}
        onReset={() => setEnabled(saved)}
      >
        <Switch
          aria-label="Enable automation"
          checked={enabled}
          onCheckedChange={setEnabled}
        />
        {expanded ? (
          <p>Automation follows the workspace delivery policy.</p>
        ) : null}
        <p role="status">Saved automation: {saved ? "enabled" : "disabled"}.</p>
      </SettingsSection>
      </div>
    </div>
  );
}
