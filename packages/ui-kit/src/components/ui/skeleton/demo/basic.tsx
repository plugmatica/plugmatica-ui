"use client";

import * as React from "react";
import { Button, Skeleton } from "@plugmatica/ui-kit";

/** Shape a text-loading preview by changing the number of placeholder rows. */
const lineWidths = ["w-full", "w-5/6", "w-3/4", "w-2/3", "w-1/2"];

export default function App() {
  const [rows, setRows] = React.useState(3);

  return (
    <div className="max-w-md space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outlined"
          disabled={rows === 1}
          onClick={() => setRows((count) => Math.max(1, count - 1))}
        >
          Remove row
        </Button>
        <Button
          size="sm"
          variant="outlined"
          disabled={rows === lineWidths.length}
          onClick={() => setRows((count) => Math.min(lineWidths.length, count + 1))}
        >
          Add row
        </Button>
      </div>
      <div className="w-full space-y-2" aria-label="Text placeholder preview">
        {lineWidths.slice(0, rows).map((width, index) => (
          <Skeleton key={index} className={`h-3 ${width}`} />
        ))}
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {rows} decorative placeholder {rows === 1 ? "row" : "rows"}. This is a shape preview, not a progress indicator.
      </p>
    </div>
  );
}
