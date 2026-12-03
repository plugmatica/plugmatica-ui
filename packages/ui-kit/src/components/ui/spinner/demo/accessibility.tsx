"use client";

import * as React from "react";
import { Button, Spinner, Stack, Typography, Card } from "@plugmatica/ui-kit";

/** Locally simulated workflow: use a visible label to name a status spinner. */
export default function App() {
  const [busy, setBusy] = React.useState(true);
  const labelId = React.useId();

  return (
    <Stack gap="md">
      <Stack direction="row">
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setBusy((value) => !value)}
        >
          {busy ? "Finish sample sync" : "Restart sample sync"}
        </Button>
      </Stack>
      <Card
        role="region"
        variant="outline"
        aria-label="Sample records"
        aria-busy={busy}
      >
        {busy ? (
          <Stack direction="row" align="center" gap="sm">
            <Spinner aria-labelledby={labelId} />
            <Typography.Text id={labelId}>
              Synchronising sample records
            </Typography.Text>
          </Stack>
        ) : (
          <Typography.Text as="p" role="status">
            Sample records are ready.
          </Typography.Text>
        )}
      </Card>
      <Typography.Text as="p" size="xs" color="muted">
        A labelled spinner has role=status; unlike the decorative spinner, it is
        available to assistive technology. This example performs no network
        request.
      </Typography.Text>
    </Stack>
  );
}
