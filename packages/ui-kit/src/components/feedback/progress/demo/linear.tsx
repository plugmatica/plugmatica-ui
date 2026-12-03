import { Button, Progress, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const TOTAL_BATCHES = 5;

export default function LinearProgressDemo() {
  const [completed, setCompleted] = React.useState(2);
  const isComplete = completed === TOTAL_BATCHES;

  return (
    <Stack role="region" aria-label="Batch import preview" gap="md">
      <Progress
        value={completed}
        max={TOTAL_BATCHES}
        color={isComplete ? "success" : "primary"}
        label={`Importing sample batches: ${completed} of ${TOTAL_BATCHES}`}
        showValue
      />
      <Stack direction="row" wrap gap="sm">
        <Button
          size="sm"
          disabled={isComplete}
          onClick={() =>
            setCompleted((current) => Math.min(current + 1, TOTAL_BATCHES))
          }
        >
          Complete next batch
        </Button>
        <Button size="sm" variant="outlined" onClick={() => setCompleted(0)}>
          Reset example
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {isComplete
          ? "All five sample batches completed locally."
          : `${TOTAL_BATCHES - completed} sample batches remaining. No import is running.`}
      </Typography.Text>
    </Stack>
  );
}
