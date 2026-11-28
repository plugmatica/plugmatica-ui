import { Kbd } from "@plugmatica/ui-kit";
import type { KbdVariant } from "@plugmatica/ui-kit";
import * as React from "react";

const variants: KbdVariant[] = ["default", "primary", "secondary", "success", "warning", "danger", "info"];

export default function App() {
  const [selected, setSelected] = React.useState<KbdVariant>("primary");
  return (
    <div className="grid max-w-lg gap-4">
      <div className="flex flex-wrap gap-3" aria-label="Available keycap semantic variants">
        {variants.map((variant) => <Kbd key={variant} variant={variant}>{variant}</Kbd>)}
      </div>
      <div className="grid gap-2">
        <label htmlFor="kbd-variant-select" className="text-sm font-medium">Preview a semantic variant</label>
        <select id="kbd-variant-select" className="w-full max-w-xs rounded-md border border-input bg-background p-2 text-sm"
          value={selected} onChange={(event) => setSelected(event.target.value as KbdVariant)}
        >
          {variants.map((variant) => <option key={variant} value={variant}>{variant}</option>)}
        </select>
        <div className="flex flex-wrap items-center gap-3">
          <Kbd variant={selected}>Ctrl+S</Kbd>
          <span role="status" className="text-sm text-muted-foreground">Selected: {selected}</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Variants change presentation only; they do not change which keys are detected or activate commands.
      </p>
    </div>
  );
}
