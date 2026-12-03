import { ErrorState, Button, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function RecoverableErrorDemo() {
  const [recovered, setRecovered] = React.useState(false);
  return recovered ? (
    <Stack gap="md" align="start">
      <Typography.Text as="p" role="status">
        Customer records loaded.
      </Typography.Text>
      <Button onClick={() => setRecovered(false)}>Simulate error again</Button>
    </Stack>
  ) : (
    <ErrorState
      title="Customer query failed"
      description="The preview request failed. Retry restores the records."
      actions={[{ key: "retry" }]}
      onAction={(action) => {
        if (action.key === "retry") setRecovered(true);
      }}
    />
  );
}
