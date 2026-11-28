import { Button, ColorPicker } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [locked, setLocked] = React.useState(true);
  const [value, setValue] = React.useState("#4a86e8");
  return (
    <div className="grid max-w-sm gap-3">
      <ColorPicker value={value} onValueChange={setValue} disabled={locked} />
      <Button variant="outlined" onClick={() => setLocked((previous) => !previous)}>
        {locked ? "Enable color editing" : "Disable color editing"}
      </Button>
      <p role="status" aria-live="polite">{locked ? "Locked" : "Editable"}: {value}</p>
    </div>
  );
};
export default App;
