import * as React from "react";
import { Rate, Stack, Typography } from "@plugmatica/ui-kit";

/** Different counts are independent controlled inputs; ten stars may wrap narrowly. */
export default function App() {
  const [confidence, setConfidence] = React.useState(2);
  const [score, setScore] = React.useState(7);
  return (
    <Stack width={384} gap="lg">
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Three-point confidence
        </Typography.Text>
        <Rate
          aria-label="Confidence"
          count={3}
          value={confidence}
          onValueChange={setConfidence}
        />
        <Typography.Text size="sm" color="muted">
          {confidence} / 3
        </Typography.Text>
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Ten-point score
        </Typography.Text>
        <Rate
          aria-label="Quality score"
          count={10}
          value={score}
          onValueChange={setScore}
        />
        <Typography.Text size="sm" color="muted">
          {score} / 10
        </Typography.Text>
      </Stack>
      <Typography.Text
        as="p"
        size="sm"
        color="muted"
        role="status"
        aria-live="polite"
      >
        Confidence {confidence} of 3; quality {score} of 10.
      </Typography.Text>
    </Stack>
  );
}
