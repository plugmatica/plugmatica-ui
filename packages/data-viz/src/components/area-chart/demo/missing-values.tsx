import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { AreaChart } from "@plugmatica/data-viz";

const readings = [
  { day: "Mon", output: 56 },
  { day: "Tue", output: 63 },
  { day: "Wed", output: null },
  { day: "Thu", output: 71 },
  { day: "Fri", output: 67 },
];

export default function AreaMissingValuesDemo() {
  const [connectMissing, setConnectMissing] = React.useState(false);
  return (
    <Stack gap="md" role="region" aria-label="Area chart missing-value policy">
      <Checkbox
        label="Connect observations across missing days"
        checked={connectMissing}
        onCheckedChange={(checked) => setConnectMissing(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {connectMissing
          ? "Gap connected (not an observed zero)"
          : "Missing Wednesday remains a gap"}
      </Typography.Text>
      <AreaChart
        label="Daily energy output"
        description="The null observation on Wednesday represents missing telemetry, not a zero measurement."
        data={readings}
        x={{ field: "day", label: "Day" }}
        y={{ label: "MWh", includeZero: true }}
        series={[{ field: "output", label: "Output" }]}
        connectMissing={connectMissing}
        height={260}
      />
    </Stack>
  );
}
