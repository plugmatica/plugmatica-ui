"use client";

import * as React from "react";
import { Slider, Stack, Typography } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [standard, setStandard] = React.useState([50]);
  const [inverted, setInverted] = React.useState([50]);
  const [range, setRange] = React.useState([20, 80]);

  return (
    <Stack direction="row" wrap align="start" gap="xl">
      <Stack align="center" gap="md">
        <Typography.Text size="xs" weight="bold" color="muted">
          Standard
        </Typography.Text>
        <Slider
          aria-label="Vertical level"
          value={standard}
          onValueChange={setStandard}
          orientation="vertical"
        />
        <Typography.Text size="xs" aria-live="polite" role="status">
          {standard[0]}%
        </Typography.Text>
      </Stack>
      <Stack align="center" gap="md">
        <Typography.Text size="xs" weight="bold" color="muted">
          Inverted
        </Typography.Text>
        <Slider
          aria-label="Inverted vertical level"
          value={inverted}
          onValueChange={setInverted}
          orientation="vertical"
          inverted
        />
        <Typography.Text size="xs" aria-live="polite" role="status">
          {inverted[0]}%
        </Typography.Text>
      </Stack>
      <Stack align="center" gap="md">
        <Typography.Text size="xs" weight="bold" color="muted">
          Range
        </Typography.Text>
        <Slider
          value={range}
          onValueChange={setRange}
          orientation="vertical"
          thumbAriaLabels={["Minimum vertical level", "Maximum vertical level"]}
        />
        <Typography.Text size="xs" aria-live="polite" role="status">
          {range[0]}–{range[1]}%
        </Typography.Text>
      </Stack>
    </Stack>
  );
};

export default App;
