import * as React from "react";
import { Sparkline } from "@plugmatica/data-viz";

type Row = { minute: number; response: number | null };
const observations: Row[] = [
  { minute: 0, response: 12 },
  { minute: 1, response: 17 },
  { minute: 3, response: null },
  { minute: 4, response: 15 },
  { minute: 6, response: 21 },
  { minute: 9, response: 19 },
];

export default function MissingSparklineDemo() {
  const [fillGap, setFillGap] = React.useState(false);
  const data = observations.map((row) => ({ ...row, response: row.response === null && fillGap ? 0 : row.response }));
  return (
    <section aria-label="Sparkline missing reading demonstration">
      <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--pm-space-2)" }}>
        <input type="checkbox" checked={fillGap} onChange={(event) => setFillGap(event.currentTarget.checked)} />
        Replace missing reading with a real zero
      </label>
      <p role="status">{fillGap ? "The three-minute reading is now an observed zero." : "A missing three-minute reading breaks the trend; zero is not inferred."}</p>
      <Sparkline data={data} label="Response-time sample" description="Irregular numeric X spacing and missing readings" xField="minute" yField="response" variant="area" baseline={15} tone="info" height={52} />
    </section>
  );
}
