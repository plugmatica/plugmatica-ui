import { ErrorState, Button } from "@plugmatica/ui-kit";
import * as React from "react";

export default function RecoverableErrorDemo() {
  const [recovered, setRecovered] = React.useState(false);
  return recovered ? (
    <div>
      <p role="status">Customer records loaded.</p>
      <Button onClick={() => setRecovered(false)}>Simulate error again</Button>
    </div>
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
