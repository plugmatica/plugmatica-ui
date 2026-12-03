import { ErrorState, Icons } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [showSteps, setShowSteps] = React.useState(false);
  return (
    <ErrorState
      icon={<Icons.Settings aria-hidden="true" />}
      title="Configuration required"
      description={
        showSteps
          ? "Open the integration settings and verify its connection details."
          : "Update the integration settings before trying again."
      }
      actions={[{ key: "settings-help", label: "Show configuration steps" }]}
      onAction={(action) => {
        if (action.key === "settings-help") setShowSteps(true);
      }}
    />
  );
};

export default App;
