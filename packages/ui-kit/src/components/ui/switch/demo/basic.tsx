import * as React from "react";
import { Switch } from "@plugmatica/ui-kit";

const App = () => {
  const [enabled, setEnabled] = React.useState(true);

  return (
    <div className="flex flex-col gap-2">
      <Switch
        label="Show activity summaries"
        checked={enabled}
        onCheckedChange={setEnabled}
      />
      <p className="text-sm text-muted-foreground" role="status">
        Activity summaries are {enabled ? "on" : "off"} in this preview.
      </p>
    </div>
  );
};

export default App;
