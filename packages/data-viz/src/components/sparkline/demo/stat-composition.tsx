import { Card, Grid, Stack } from "@plugmatica/ui-kit";
import { Sparkline, Stat } from "@plugmatica/data-viz";

const data = [
  { day: "2026-09-01", cases: 15100 },
  { day: "2026-09-02", cases: 15800 },
  { day: "2026-09-03", cases: 16250 },
  { day: "2026-09-04", cases: 16900 },
  { day: "2026-09-05", cases: 17150 },
  { day: "2026-09-06", cases: 17600 },
  { day: "2026-09-07", cases: 18000 },
];

export default function StatSparklineDemo() {
  return (
    <Stack width={420}>
      <Card variant="outline">
        <Grid layout="auto-fit" minItemWidth={112} align="end" gap="md">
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
          />
          <Sparkline
            data={data}
            label="Cases trend"
            description="Daily case throughput rises across the last seven days."
            xField="day"
            yField="cases"
            tone="success"
            height={52}
          />
        </Grid>
      </Card>
    </Stack>
  );
}
