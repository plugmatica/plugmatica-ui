import { EmptyState, Stack } from "@plugmatica/ui-kit";
import * as React from "react";

// A passive empty state needs no action. The sm preset uses governed compact padding.
const App = () => (
  <Stack width={384}>
    <EmptyState
      size="sm"
      title="No messages yet"
      description="Messages appear here after the first conversation."
      actions={[]}
    />
  </Stack>
);

export default App;
