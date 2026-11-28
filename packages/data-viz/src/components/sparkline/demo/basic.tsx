import { Sparkline } from "@plugmatica/data-viz";

const data = [
  { day: "2026-09-01", orders: 112 },
  { day: "2026-09-02", orders: 118 },
  { day: "2026-09-03", orders: 116 },
  { day: "2026-09-04", orders: 127 },
  { day: "2026-09-05", orders: 131 },
  { day: "2026-09-06", orders: 138 },
  { day: "2026-09-07", orders: 142 },
];

export default function BasicSparklineDemo() {
  return (
    <div style={{ width: 220 }}>
      <Sparkline
        data={data}
        label="Orders trend"
        description="Orders rise from 112 to 142 across seven days."
        xField="day"
        yField="orders"
      />
    </div>
  );
}
