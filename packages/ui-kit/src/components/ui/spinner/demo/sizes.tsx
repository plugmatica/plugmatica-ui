"use client";

import * as React from "react";
import { Button, Spinner } from "@plugmatica/ui-kit";

const sizes = ["sm", "md", "lg"] as const;

/** Choose a size to see the actual `size` prop update. */
export default function App() {
  const [size, setSize] = React.useState<(typeof sizes)[number]>("md");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Spinner size">
        {sizes.map((option) => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant="outlined"
            aria-pressed={size === option}
            onClick={() => setSize(option)}
          >
            {option}
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Spinner size={size} />
        <span role="status" className="text-sm text-muted-foreground">
          {size} visual indicator selected
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Size affects the ring geometry; the indicator remains decorative beside readable text.
      </p>
    </div>
  );
}
