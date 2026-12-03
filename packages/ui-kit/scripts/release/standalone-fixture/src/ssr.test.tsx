// @vitest-environment node
import * as React from "react";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { Button, Card } from "@plugmatica/ui-kit";
import { LineChart, Sparkline, Stat } from "@plugmatica/data-viz";
import "@plugmatica/ui-kit/styles.css";
import "@plugmatica/data-viz/styles.css";
const data = [
  { month: "Jan", x: 1, value: 12 },
  { month: "Feb", x: 2, value: 18 },
];
test("CSS-aware Vite SSR imports UI and renderer-free data visualisations", () => {
  // Vite/Vitest processes package CSS; this is not a native Node CSS import.
  const html = renderToString(
    <Card title="Prerendered">
      <Button>Prerendered button</Button>
      <Stat label="Total" value={42} />
      <Sparkline label="Trend" data={data} xField="x" yField="value" />
    </Card>,
  );
  expect(html).toContain("Prerendered button");
  expect(html).toContain("Total");
  expect(html).not.toContain("<canvas");
});
test("full-chart prerender emits an accessible placeholder, not server ECharts", () => {
  const html = renderToString(
    <LineChart
      data={data}
      label="Monthly trend"
      description="Prerendered chart"
      x={{ field: "month" }}
      series={[{ field: "value", label: "Value" }]}
    />,
  );
  expect(html).toContain("Monthly trend");
  expect(html).not.toContain("<canvas");
});
