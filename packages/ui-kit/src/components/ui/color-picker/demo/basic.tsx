import { ColorPicker } from "@plugmatica/ui-kit";
import * as React from "react";

// Uncontrolled: the picker owns its value. We observe updates for local preview.
const App: React.FC = () => {
  const [color, setColor] = React.useState("#4a86e8");
  return (
    <div className="grid max-w-sm gap-3">
      <ColorPicker defaultValue="#4a86e8" onValueChange={setColor} />
      <div className="flex items-center gap-2">
        <span className="text-sm">Preview:</span>
        <span className="h-8 w-8 rounded border border-border" style={{ backgroundColor: color }} aria-hidden="true" />
        <output aria-live="polite" className="font-mono text-sm">{color}</output>
      </div>
      <p className="text-xs text-muted-foreground">Select a swatch or type a six-digit hex value. Changes are local to this example.</p>
    </div>
  );
};

export default App;
