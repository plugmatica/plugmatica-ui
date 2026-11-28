import * as React from "react";
import { Button, NumberRange } from "@plugmatica/ui-kit";

/** Compare explicit hard bounds with temporarily disabled editing. */
export default function App() {
  const [range, setRange] = React.useState<[number | null, number | null]>([100, 500]);
  const [locked, setLocked] = React.useState(true);
  return (
    <div className="grid max-w-sm gap-4">
      <section className="grid gap-2">
        <p className="text-sm font-medium">Bounded inventory range (0–1,000)</p>
        <NumberRange aria-label="Inventory" value={range} onValueChange={setRange}
          min={0} max={1000} placeholder={["Min stock", "Max stock"]} />
      </section>
      <section className="grid gap-2">
        <p className="text-sm font-medium">Approval threshold</p>
        <NumberRange aria-label="Approval threshold" defaultValue={[10, 50]} disabled={locked} />
        <Button type="button" variant="outlined" onClick={() => setLocked((v) => !v)}>
          {locked ? "Allow threshold editing" : "Lock threshold editing"}
        </Button>
      </section>
      <p role="status" className="text-sm text-muted-foreground">
        Inventory: {range[0] ?? "empty"}–{range[1] ?? "empty"}. Threshold {locked ? "locked" : "editable"}.
      </p>
    </div>
  );
}
