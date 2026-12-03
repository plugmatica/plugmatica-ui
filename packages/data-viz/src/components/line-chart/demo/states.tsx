import { Grid, Stack, Typography } from "@plugmatica/ui-kit";
import type { ReactNode } from "react";
import { LineChart } from "@plugmatica/data-viz";

type Row = { month: string; value: number };
const data: Row[] = [{ month: "Jan", value: 12 }];
const emptyData: Row[] = [];
const common = {
  label: "State example",
  description: "Predictable non-data chart state.",
  x: { field: "month" as const },
  series: [{ field: "value" as const, label: "Value" }],
  height: 132,
};

function StateCell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Stack gap="xs" shrink>
      <Typography.Text size="xs" color="muted" weight="semibold">
        {title}
      </Typography.Text>
      {children}
    </Stack>
  );
}

export default function ChartStatesLineChartDemo() {
  return (
    <Grid layout="auto-fit" minItemWidth={180} gap="lg">
      <StateCell title="Loading">
        <LineChart
          label={common.label}
          description={common.description}
          x={common.x}
          series={common.series}
          height={common.height}
          data={data}
          loading
          loadingMessage="Refreshing operational data…"
        />
      </StateCell>
      <StateCell title="Empty">
        <LineChart
          label={common.label}
          description={common.description}
          x={common.x}
          series={common.series}
          height={common.height}
          data={emptyData}
          emptyMessage="No history is available for this period."
        />
      </StateCell>
      <StateCell title="Error">
        <LineChart
          label={common.label}
          description={common.description}
          x={common.x}
          series={common.series}
          height={common.height}
          data={data}
          errorMessage="The reporting service could not return this series."
        />
      </StateCell>
    </Grid>
  );
}
