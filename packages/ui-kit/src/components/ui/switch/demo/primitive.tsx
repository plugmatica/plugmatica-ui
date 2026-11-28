import * as React from "react";
import { Switch } from "@plugmatica/ui-kit";

const App = () => {
  const [enabled, setEnabled] = React.useState(false);

  return (
    <div className="flex items-center gap-3">
      <Switch
        aria-label="Enable compact alert indicators"
        checked={enabled}
        onCheckedChange={setEnabled}
      />
      <span className="text-sm text-muted-foreground" role="status">
        Compact alert indicators: {enabled ? "on" : "off"}
      </span>
    </div>
  );
};

export default App;
