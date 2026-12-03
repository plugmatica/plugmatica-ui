import { NumberInput, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [committed, setCommitted] = React.useState<number | null>(12);
  const [live, setLive] = React.useState<number | null>(12);
  return (
    <Stack width={384} gap="md">
      <NumberInput
        placeholder='commitMode="commit" (updates on blur/enter/step)'
        aria-label="Commit on blur or Enter"
        value={committed}
        onValueChange={setCommitted}
        commitMode="commit"
        min={0}
        max={100}
        step={1}
      />

      <NumberInput
        placeholder='commitMode="change" (updates while typing)'
        aria-label="Live numeric changes"
        value={live}
        onValueChange={setLive}
        commitMode="change"
        min={0}
        max={100}
        step={1}
      />
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Committed: {committed ?? "empty"}; live: {live ?? "empty"}. Type, then
        press Enter or blur the first field to compare.
      </Typography.Text>
    </Stack>
  );
};

export default App;
