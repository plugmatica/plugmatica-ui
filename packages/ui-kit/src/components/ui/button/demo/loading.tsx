import { Button, Stack, Typography, Icon } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonLoadingDemo() {
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);

  return (
    <Stack align="start" gap="md">
      <Stack direction="row" align="center" wrap gap="md">
        <Button
          leading={<Icon name="Save" />}
          loading={saving}
          onClick={() => {
            setSaving(true);
            setFinished(false);
          }}
        >
          {saving ? "Saving sample…" : "Start local save"}
        </Button>
        <Button
          variant="outlined"
          disabled={!saving}
          onClick={() => {
            setSaving(false);
            setFinished(true);
          }}
        >
          Complete sample save
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {saving
          ? "Sample save in progress; the first button is disabled and busy."
          : finished
            ? "Sample save completed."
            : "Start the local simulation to see the loading state."}
      </Typography.Text>
      <Typography.Text as="p" size="sm">
        Loading replaces the leading icon with a spinner and sets{" "}
        <Typography.Text as="strong" size="sm" weight="medium" color="inherit">
          aria-busy
        </Typography.Text>
        . No network request is made.
      </Typography.Text>
    </Stack>
  );
}
