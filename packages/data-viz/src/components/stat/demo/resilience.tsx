import { Grid, Stack } from "@plugmatica/ui-kit";
import { Stat } from "@plugmatica/data-viz";

export default function StatResilienceDemo() {
  return (
    <Stack gap="lg">
      <Grid layout="auto-fit" minItemWidth={150} gap="md">
        <Stat
          label="Orders"
          value={18420}
          format={{ type: "integer", notation: "compact" }}
          size="sm"
          variant="panel"
        />
        <Stat
          label="On-time"
          value={96.8}
          format={{ type: "percent" }}
          status={{ label: "Healthy", tone: "success" }}
          size="sm"
          variant="panel"
        />
        <Stat
          label="Dwell"
          value={43}
          format={{ type: "duration", unit: "minute" }}
          trend={{
            value: -5,
            format: { type: "duration", unit: "minute" },
            direction: "down",
            tone: "success",
            label: "vs yesterday",
          }}
          size="sm"
          variant="panel"
        />
        <Stat
          label="Claims"
          value={42}
          format={{ type: "integer" }}
          status={{ label: "Attention", tone: "danger" }}
          size="sm"
          variant="soft"
          tone="danger"
        />
      </Grid>

      <Grid layout="auto-fit" minItemWidth={220} gap="lg">
        <Stat
          label="International consolidated shipment value"
          value={12456789.42}
          format={{ type: "currency", currency: "GBP" }}
          supportingText="Current declared value across active consolidated loads"
          footer="Updated from finance 2 minutes ago"
          variant="panel"
        />
        <Stat
          label="Average processing time"
          value={0}
          supportingText="Waiting for the latest operational snapshot"
          progress={{ value: 0, label: "Loading target" }}
          footer="Updated just now"
          variant="panel"
          loading
        />
        <Stat
          label="Open tasks"
          value={18}
          format={{ type: "integer" }}
          supportingText="No comparison available"
          footer="Updated just now"
          variant="panel"
        />
      </Grid>
    </Stack>
  );
}
