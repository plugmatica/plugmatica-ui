import { Stack, Typography } from "@plugmatica/ui-kit";
import { BarChart } from "@plugmatica/data-viz";

const variance = [
  { region: "Northern region", variance: 12 },
  { region: "Western region", variance: -7 },
  { region: "Central region", variance: 0 },
  { region: "Southern region", variance: -14 },
];

export default function DivergingBarChartDemo() {
  return (
    <Stack
      gap="md"
      role="region"
      aria-label="Positive and negative horizontal bars"
    >
      <Typography.Text as="p" size="sm" color="muted">
        Positive bars extend right from plan; negative bars extend left, with
        rounded outer caps.
      </Typography.Text>
      <BarChart
        label="Regional variance from plan"
        description="Signed percentage point variances. Zero is the plan; negative figures are below target."
        data={variance}
        x={{ field: "region", label: "Region" }}
        y={{
          label: "Percentage points",
          min: -20,
          max: 20,
          format: { type: "percent", input: "percent" },
        }}
        gridLines="both"
        referenceLines={[{ value: 0, label: "Plan", intent: "target" }]}
        series={[{ field: "variance", label: "Variance" }]}
        height={300}
      />
    </Stack>
  );
}
