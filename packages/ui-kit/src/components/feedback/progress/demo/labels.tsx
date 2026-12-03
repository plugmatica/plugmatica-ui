import { Button, Progress, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const TOTAL_CONTACTS = 12;

export default function ProgressLabelsDemo() {
  const [completed, setCompleted] = React.useState(3);

  return (
    <Stack
      role="region"
      aria-label="Progress naming and custom maximum"
      gap="lg"
    >
      <Progress
        value={completed}
        max={TOTAL_CONTACTS}
        label="Import contacts"
        showValue
      />
      <Progress
        value={completed}
        max={TOTAL_CONTACTS}
        aria-label="Contacts imported, compact indicator"
        showValue
        valuePosition="end"
      />
      <Stack direction="row" wrap align="center" gap="lg">
        <Progress
          type="circular"
          value={completed}
          max={TOTAL_CONTACTS}
          label={`${completed} / ${TOTAL_CONTACTS}`}
          aria-label="Contacts imported"
          size={80}
          thickness={4}
        />
        <Typography.Text as="p" size="sm" color="muted">
          The circular overlay displays a count. Its separate accessible name
          identifies the operation.
        </Typography.Text>
      </Stack>
      <Stack direction="row" wrap gap="sm">
        <Button
          size="sm"
          disabled={completed === TOTAL_CONTACTS}
          onClick={() =>
            setCompleted((value) => Math.min(TOTAL_CONTACTS, value + 3))
          }
        >
          Add 3 contacts
        </Button>
        <Button size="sm" variant="outlined" onClick={() => setCompleted(0)}>
          Start over
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {completed} of {TOTAL_CONTACTS} sample contacts imported locally.
      </Typography.Text>
    </Stack>
  );
}
