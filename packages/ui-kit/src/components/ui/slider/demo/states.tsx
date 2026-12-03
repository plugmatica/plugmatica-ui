"use client";

import * as React from "react";
import { Button, Slider, Stack, Typography } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [draft, setDraft] = React.useState([20]);
  const [committed, setCommitted] = React.useState(20);
  return (
    <Stack width={384} gap="xl">
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Step by 10 and release to commit
        </Typography.Text>
        <Slider
          aria-label="Alert threshold"
          value={draft}
          onValueChange={setDraft}
          onValueCommit={(value) => setCommitted(value[0])}
          min={0}
          max={100}
          step={10}
        />
        <Typography.Text as="p" size="sm" color="muted" role="status">
          Preview: {draft[0]}%; last committed locally: {committed}%
        </Typography.Text>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => {
            setDraft([20]);
            setCommitted(20);
          }}
        >
          Reset threshold
        </Button>
      </Stack>
      <Stack gap="sm">
        <Typography.Text as="p" size="sm" weight="medium">
          Disabled for read-only policy
        </Typography.Text>
        <Slider aria-label="Read-only limit" defaultValue={[40]} disabled />
        <Typography.Text as="p" size="sm" color="muted">
          The disabled thumb cannot be dragged or changed with the keyboard.
        </Typography.Text>
      </Stack>
    </Stack>
  );
};

export default App;
