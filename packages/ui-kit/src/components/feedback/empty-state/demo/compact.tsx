import { EmptyState } from "@plugmatica/ui-kit";
import * as React from "react";

// A passive empty state needs no action. The sm preset uses governed compact padding.
const App = () => (
  <div className="max-w-sm">
    <EmptyState
      size="sm"
      title="No messages yet"
      description="Messages appear here after the first conversation."
      actions={[]}
    />
  </div>
);

export default App;
