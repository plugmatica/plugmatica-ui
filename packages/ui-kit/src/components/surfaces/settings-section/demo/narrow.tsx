import {
  Button,
  SettingsSection,
  Switch,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import { useState } from "react";
export default function SettingsSectionNarrowDemo() {
  const [enabled, setEnabled] = useState(true);
  const [saved, setSaved] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [width, setWidth] = useState(300);
  return (
    <Stack shrink gap="md">
      <Stack direction="row" wrap>
        <Button
          variant="outlined"
          size="sm"
          onClick={() => setWidth((value) => (value === 300 ? 520 : 300))}
        >
          Show {width === 300 ? "wide" : "narrow"} container
        </Button>
      </Stack>
      <Typography.Text as="p" role="status">
        Local preview width: {width}px. At narrow widths action labels wrap
        without horizontal overflow.
      </Typography.Text>
      <Stack width={width} shrink>
        <SettingsSection
          title="Notification and automation preferences"
          description="Long descriptions and actions wrap inside a narrow plugin area."
          dirty={enabled !== saved}
          actions={[
            {
              key: "advanced",
              label: "Advanced notification settings",
              variant: "outlined",
            },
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
            <Typography.Text as="p">
              Automation follows the workspace delivery policy.
            </Typography.Text>
          ) : null}
          <Typography.Text as="p" role="status">
            Saved automation: {saved ? "enabled" : "disabled"}.
          </Typography.Text>
        </SettingsSection>
      </Stack>
    </Stack>
  );
}
