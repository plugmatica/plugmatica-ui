import { Button, Progress, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const stages = [
  { label: "Waiting for a progress estimate", value: undefined },
  { label: "Halfway through the sample operation", value: 50 },
  { label: "Sample operation completed", value: 100 },
] as const;

export default function IndeterminateProgressDemo() {
  const [stage, setStage] = React.useState(0);
  const current = stages[stage];

  return (
    <Stack
      role="region"
      aria-label="Unknown and known progress states"
      gap="lg"
    >
      <Progress
        value={current.value}
        label="Sample file preparation"
        showValue
      />
      <Stack direction="row" align="center" gap="lg">
        <Progress
          type="circular"
          value={current.value}
          showValue
          size={48}
          aria-label="Sample file preparation"
        />
        <Typography.Text as="p" role="status" size="sm" color="muted">
          {current.label}
        </Typography.Text>
      </Stack>
      <Stack direction="row">
        <Button
          size="sm"
          onClick={() =>
            setStage((currentStage) => (currentStage + 1) % stages.length)
          }
        >
          {stage === 2 ? "Restart sample" : "Advance sample state"}
        </Button>
      </Stack>
      <Typography.Text as="p" size="xs" color="muted">
        With no value, progress is indeterminate and omits aria-valuenow. This
        is a local state demonstration.
      </Typography.Text>
    </Stack>
  );
}
