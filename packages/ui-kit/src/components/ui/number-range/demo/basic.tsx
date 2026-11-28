import * as React from "react";
import { NumberRange } from "@plugmatica/ui-kit";

/** Controlled price filter: both numeric endpoints drive one application range. */
export default function App() {
  const [price, setPrice] = React.useState<[number | null, number | null]>([10, 50]);
  return (
    <div className="grid max-w-sm gap-3">
      <div className="text-sm font-medium">Price filter (£)</div>
      <NumberRange aria-label="Price" value={price} onValueChange={setPrice} min={0} max={100} />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Showing results from £{price[0] ?? 0} to £{price[1] ?? 100} (local preview)
      </p>
    </div>
  );
}
