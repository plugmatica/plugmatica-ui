import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";
import { LineChart } from "@plugmatica/data-viz";

type Row = { day: string; measured: number | null };
const data: Row[] = [
  { day: "Mon", measured: 42 },
  { day: "Tue", measured: 45 },
  { day: "Wed", measured: null },
  { day: "Thu", measured: 51 },
  { day: "Fri", measured: 49 },
];

export default function ConnectMissingLineChartDemo() {
  const [connectMissing, setConnectMissing] = React.useState(true);
  return (
    <Stack gap="md" role="region" aria-label="Line gap connection policy">
      <Checkbox
        label="Connect across missing observations"
        checked={connectMissing}
        onCheckedChange={(checked) => setConnectMissing(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {connectMissing
          ? "Tuesday and Thursday are connected; Wednesday is still unobserved."
          : "The line breaks at Wednesday’s unobserved reading."}
      </Typography.Text>
      <LineChart
        label="Estimated continuity"
        description="The missing Wednesday reading is never treated as an observed zero; choose whether to join neighbouring points."
        data={data}
        x={{ field: "day", label: "Day" }}
        y={{ label: "Reading", includeZero: false }}
        connectMissing={connectMissing}
        series={[{ field: "measured", label: "Measured" }]}
      />
    </Stack>
  );
}
