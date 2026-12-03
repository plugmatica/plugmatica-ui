import { Grid, Stack, Typography } from "@plugmatica/ui-kit";
import { Stat } from "@plugmatica/data-viz";
import { useState } from "react";

export default function ClickableStatDemo() {
  const [selected, setSelected] = useState(
    "Select a metric to preview its details.",
  );
  return (
    <Stack gap="md">
      <Grid layout="auto-fit" minItemWidth={220} gap="lg">
        <Stat
          label="Open claims"
          value={42}
          status={{ label: "Attention", tone: "danger" }}
          variant="soft"
          tone="danger"
          action={{
            label: "Review open claims",
            onSelect: () =>
              setSelected("Open claims selected (local preview)."),
          }}
          footer="Current operational snapshot"
        />
        <Stat
          label="Available capacity"
          value={78}
          format={{ type: "percent" }}
          variant="panel"
          action={{
            label: "View capacity details",
            onSelect: () => setSelected("Capacity selected (local preview)."),
          }}
          footer="Across all sites"
        />
        <Stat
          label="Pending report"
          value={0}
          variant="panel"
          action={{
            label: "Report not available",
            disabled: true,
            onSelect: () => setSelected("Unexpected activation"),
          }}
        />
      </Grid>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {selected}
      </Typography.Text>
    </Stack>
  );
}
