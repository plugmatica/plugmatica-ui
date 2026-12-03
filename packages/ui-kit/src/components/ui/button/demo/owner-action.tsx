import { Button, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonOwnerActionDemo() {
  const [status, setStatus] = useState("Choose an owner action");

  return (
    <Stack align="start" gap="sm">
      <Stack direction="row" align="center" wrap gap="sm">
        <Button
          type="button"
          action={() => Promise.resolve("Demo draft saved")}
          onActionResult={(result) => setStatus(String(result))}
          onActionError={(error) => setStatus(`Save failed: ${error.message}`)}
        >
          Save sample draft
        </Button>
        <Button
          type="button"
          variant="outlined"
          color="destructive"
          action={async () => {
            throw new Error("Simulated failure");
          }}
          onActionResult={() => setStatus("Unexpected success")}
          onActionError={(error) => setStatus(`Handled: ${error.message}`)}
        >
          Simulate failure
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {status}
      </Typography.Text>
      <Typography.Text as="p" size="sm">
        Both owner actions are local simulations; neither sends data to a
        server.
      </Typography.Text>
    </Stack>
  );
}
