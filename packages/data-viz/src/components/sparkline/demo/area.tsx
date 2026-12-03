import { Stack } from "@plugmatica/ui-kit";
import { Sparkline } from "@plugmatica/data-viz";

const data = [
  { hour: 0, utilisation: 54 },
  { hour: 4, utilisation: 61 },
  { hour: 8, utilisation: 73 },
  { hour: 12, utilisation: 69 },
  { hour: 16, utilisation: 82 },
  { hour: 20, utilisation: 77 },
  { hour: 24, utilisation: 86 },
];

export default function AreaSparklineDemo() {
  return (
    <Stack width={220}>
      <Sparkline
        data={data}
        label="Capacity utilisation"
        description="Utilisation rises through the day with two brief dips."
        xField="hour"
        yField="utilisation"
        variant="area"
        tone="info"
      />
    </Stack>
  );
}
