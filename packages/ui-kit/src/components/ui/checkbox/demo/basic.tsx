import { Checkbox } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [selected, setSelected] = React.useState(false);

  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-3">
        <Checkbox
          aria-label="Select the sample item"
          checked={selected}
          onCheckedChange={(checked) => setSelected(checked === true)}
        />
        <span className="text-[length:var(--pm-text-sm)] text-muted-foreground">
          Standalone control (no field label)
        </span>
      </div>
      <p role="status" aria-live="polite">
        Sample item: {selected ? "selected" : "not selected"}.
      </p>
    </div>
  );
};

export default App;
