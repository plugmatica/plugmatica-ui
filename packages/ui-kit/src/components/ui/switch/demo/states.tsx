import * as React from "react";
import { Switch } from "@plugmatica/ui-kit";

const App = () => {
  const [active, setActive] = React.useState(false);

  return (
    <div className="flex flex-col gap-3 text-sm">
      <Switch label="Editable setting" checked={active} onCheckedChange={setActive} />
      <Switch label="Disabled while on" disabled defaultChecked />
      <Switch label="Disabled while off" disabled />
      <p className="text-muted-foreground" role="status">
        Editable setting: {active ? "on" : "off"}. The disabled examples cannot be changed.
      </p>
    </div>
  );
};

export default App;
