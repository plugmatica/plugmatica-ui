import * as React from "react";
import { Textarea, Stack, Typography } from "@plugmatica/ui-kit";

const App = () => {
  const countId = React.useId();
  const resizeId = React.useId();
  const [summary, setSummary] = React.useState("");

  return (
    <Stack width={448} gap="xl">
      <Stack gap="sm">
        <Typography.Text htmlFor={countId} as="label" size="sm" weight="medium">
          Summary with an 80-character limit
        </Typography.Text>
        <Textarea
          id={countId}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="Summarise the update…"
          showCount
          maxLength={80}
          rows={3}
        />
        <Typography.Text as="p" size="xs" color="muted">
          {80 - summary.length} characters remaining.
        </Typography.Text>
      </Stack>
      <Stack gap="sm">
        <Typography.Text
          htmlFor={resizeId}
          as="label"
          size="sm"
          weight="medium"
        >
          Notes that grow with each new line
        </Typography.Text>
        <Textarea
          id={resizeId}
          defaultValue="Try adding several new lines."
          autoResize
          minRows={2}
          maxRows={6}
          placeholder="Add another line…"
        />
        <Typography.Text as="p" size="xs" color="muted">
          Auto-resize grows up to six rows, then scrolls; manual vertical
          resizing is disabled.
        </Typography.Text>
      </Stack>
    </Stack>
  );
};

export default App;
