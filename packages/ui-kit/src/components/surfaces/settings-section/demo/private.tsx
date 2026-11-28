import { SettingsSection, Switch } from "@plugmatica/ui-kit";
import * as React from "react";
import { DemoExtensionHost } from "../../../../demo-support/DemoExtensionHost";

const runtime = {
  renderUi: ({ point }: { point: string }) =>
    point === "items.after" ? (
      <p>Contributed policy: settings are audited.</p>
    ) : null,
};

export default function SemanticSettingsDemo() {
  const [enabled, setEnabled] = React.useState(false);
  return (
    <div className="space-y-3">
      <p>
        SettingsSection is semantic by construction, so the contributed policy
        remains part of its standard topology.
      </p>
      <DemoExtensionHost surface="settings_section" runtime={runtime}>
        <SettingsSection
          extension="developer.preferences"
          title="Developer preferences"
          description="Changes apply immediately; there is no save footer."
        >
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            label="Show developer details"
          />
          <p role="status">
            Developer details {enabled ? "enabled" : "disabled"}.
          </p>
        </SettingsSection>
      </DemoExtensionHost>
    </div>
  );
}
