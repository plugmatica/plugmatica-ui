import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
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
  const [connectMissing, setConnectMissing] = React.useState(false);
  const data = observations.map((row) => ({
    ...row,
    response: row.response === null && fillGap ? 0 : row.response,
  }));
  return (
    <Stack
      gap="md"
      role="region"
      aria-label="Sparkline missing reading demonstration"
    >
      <Checkbox
        label="Replace missing reading with a real zero"
        checked={fillGap}
        onCheckedChange={(checked) => setFillGap(checked === true)}
      />
      <Checkbox
        label="Connect missing readings"
        checked={connectMissing}
        onCheckedChange={(checked) => setConnectMissing(checked === true)}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {fillGap
          ? "The three-minute reading is now an observed zero."
          : connectMissing
            ? "The line bridges the missing reading; no zero is inferred and no measurement is invented."
            : "A missing three-minute reading breaks the trend; zero is not inferred."}
      </Typography.Text>
      <Sparkline
        data={data}
        label="Response-time sample"
        description="Irregular numeric X spacing and missing readings"
        xField="minute"
        yField="response"
        variant="area"
        connectMissing={connectMissing}
        baseline={15}
        tone="info"
        height={52}
      />
    </Stack>
  );
}
