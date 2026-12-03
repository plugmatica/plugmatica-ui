import {
  Badge,
  Button,
  Card,
  Spacer,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

const stages = ["Prepare", "Review", "Complete"] as const;

export default function HorizontalSpacerDemo() {
  const [step, setStep] = React.useState(1);

  return (
    <Card variant="outline">
      <Stack gap="md">
        <Typography.Text as="p" size="sm" color="muted">
          A fixed, token-sized spacer separates related actions in a row.
        </Typography.Text>
        <Stack direction="row" gap="none" align="center" wrap>
          <Button
            size="sm"
            variant="outlined"
            disabled={step === 0}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
          >
            Previous
          </Button>
          <Spacer axis="x" size="md" />
          <Button
            size="sm"
            disabled={step === stages.length - 1}
            onClick={() =>
              setStep((current) => Math.min(stages.length - 1, current + 1))
            }
          >
            Next
          </Button>
        </Stack>
        <Card variant="subtle" density="compact">
          <Stack direction="row" align="center" justify="between" gap="sm" wrap>
            <Typography.Text size="sm">Progress</Typography.Text>
            <Badge variant="secondary">
              {step + 1} / {stages.length}
            </Badge>
          </Stack>
        </Card>
        <Typography.Text
          as="p"
          role="status"
          aria-live="polite"
          size="sm"
          color="muted"
        >
          Local preview: {stages[step]}
        </Typography.Text>
      </Stack>
    </Card>
  );
}
