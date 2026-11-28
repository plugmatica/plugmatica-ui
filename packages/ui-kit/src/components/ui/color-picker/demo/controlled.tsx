import { Button, ColorPicker } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ColorPickerControlledDemo() {
  const [value, setValue] = React.useState("#2563eb");
  return (
    <div className="grid max-w-sm gap-3">
      <ColorPicker value={value} onValueChange={setValue} />
      <div className="flex flex-wrap gap-2">
        <Button variant="outlined" onClick={() => setValue("#2563eb")}>Set blue externally</Button>
        <Button variant="outlined" onClick={() => setValue("#16a34a")}>Set green externally</Button>
      </div>
      <p role="status" aria-live="polite">Controlled value: {value}</p>
    </div>
  );
}
