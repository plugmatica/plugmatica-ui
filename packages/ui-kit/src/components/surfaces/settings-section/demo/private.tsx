import { SettingsSection, Switch, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { DemoExtensionHost } from "../../../../demo-support/DemoExtensionHost";

const runtime = {
  renderUi: ({ point }: { point: string }) =>
    point === "items.after" ? (
      <Typography.Text as="p">
        Contributed policy: settings are audited.
      </Typography.Text>
    ) : null,
};

export default function SemanticSettingsDemo() {
  const [enabled, setEnabled] = React.useState(false);
  return (
    <Stack shrink gap="md">
      <Typography.Text as="p">
        SettingsSection is semantic by construction, so the contributed policy
        remains part of its standard topology.
      </Typography.Text>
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
          <Typography.Text as="p" role="status">
            Developer details {enabled ? "enabled" : "disabled"}.
          </Typography.Text>
        </SettingsSection>
      </DemoExtensionHost>
    </Stack>
  );
}
