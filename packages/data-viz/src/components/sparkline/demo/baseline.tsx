import { Stack } from "@plugmatica/ui-kit";
import { Sparkline } from "@plugmatica/data-viz";

const data = [
  { week: 1, service: 96.4 },
  { week: 2, service: 97.2 },
  { week: 3, service: 96.8 },
  { week: 4, service: 98.1 },
  { week: 5, service: 97.8 },
  { week: 6, service: 98.4 },
];

export default function BaselineSparklineDemo() {
  return (
    <Stack width={220}>
      <Sparkline
        data={data}
        label="On-time delivery against SLA"
        description="Service finishes above the 97 percent baseline."
        xField="week"
        yField="service"
        baseline={97}
        tone="success"
      />
    </Stack>
  );
}
