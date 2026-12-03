import { Grid, Stack, Typography } from "@plugmatica/ui-kit";
import { Stat } from "@plugmatica/data-viz";

const data = [
  { day: "2026-09-01", cases: 15100 },
  { day: "2026-09-02", cases: 15800 },
  { day: "2026-09-03", cases: 16250 },
  { day: "2026-09-04", cases: 16900 },
  { day: "2026-09-05", cases: 17150 },
  { day: "2026-09-06", cases: 17600 },
  { day: "2026-09-07", cases: 18000 },
];

export default function EmbeddedStatSparklineDemo() {
  return (
    <Stack gap="md">
      <Grid layout="auto-fit" minItemWidth={220} gap="md">
        <Stat
          label="Cases today"
          value={18000}
          format={{ type: "integer", notation: "compact" }}
          trend={{
            value: 7.2,
            format: { type: "percent" },
            direction: "up",
            tone: "success",
            label: "vs last week",
          }}
          supportingText="Across all sites"
          sparkline={{
            values: data.map((point) => point.cases),
            label: "Cases over seven days",
            description:
              "Daily case throughput rises across the last seven days.",
            tone: "success",
            height: 52,
          }}
          variant="panel"
          footer="Updated just now"
        />
        <Stat
          label="Average dwell"
          value={43}
          format={{ type: "duration", unit: "minute" }}
          sparkline={{
            values: [53, 49, null, 47, 46, 43],
            label: "Dwell over six days",
            tone: "success",
            variant: "area",
            baseline: 45,
            height: 52,
            connectMissing: true,
          }}
          variant="panel"
          footer="Target: 45 minutes"
        />
      </Grid>
      <Typography.Text weight="medium">
        Compact inline indicators
      </Typography.Text>
      <Grid layout="auto-fit" minItemWidth={180} gap="md">
        <Stat
          label="Orders"
          value="18k"
          variant="panel"
          size="sm"
          sparkline={{
            values: [12, 14, null, 15, 18],
            label: "Orders over five days",
            placement: "inline",
            connectMissing: true,
            variant: "area",
            tone: "success",
          }}
        />
        <Stat
          label="Average dwell"
          value="43 mins"
          variant="panel"
          sparkline={{
            values: [53, 49, 47, 46, 43],
            label: "Dwell over five days",
            placement: "inline",
            variant: "area",
            tone: "success",
          }}
        />
        <Stat
          label="Open claims"
          value={42}
          variant="panel"
          status={{ label: "Attention", tone: "danger" }}
          sparkline={{
            values: [18, 22, 30, null, 42],
            label: "Claims over five days",
            placement: "inline",
            connectMissing: true,
            variant: "area",
            tone: "danger",
          }}
        />
      </Grid>
      <Typography.Text color="muted" size="sm">
        Compact indicators align to the logical end. The inline history examples
        connect missing readings without inventing measurements; the full-width
        dwell history preserves its gap.
      </Typography.Text>
    </Stack>
  );
}
