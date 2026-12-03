import { ErrorState } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [attempts, setAttempts] = React.useState(0);
  const [help, setHelp] = React.useState<"diagnostics" | "support" | null>(
    null,
  );

  return (
    <ErrorState
      title="Could not load plugin data"
      description={
        help === "diagnostics"
          ? "The request is unavailable. Check your network connection."
          : help === "support"
            ? "If the problem persists, share the request ID with your administrator."
            : `Retry attempts: ${attempts}`
      }
      actions={[
        { key: "diagnostics", label: "Diagnostics", variant: "text" },
        { key: "retry" },
        { key: "support", label: "Recovery help", variant: "outlined" },
      ]}
      onAction={(action) => {
        if (action.key === "retry") {
          setAttempts((value) => value + 1);
          setHelp(null);
        }
        if (action.key === "diagnostics") setHelp("diagnostics");
        if (action.key === "support") setHelp("support");
      }}
    />
  );
};

export default App;
