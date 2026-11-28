/** Placement and collision-avoidance via the public Radix placement props. */
import * as React from "react";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@plugmatica/ui-kit";

const App = () => {
  const [lastOpened, setLastOpened] = React.useState("none");
  return (
    <div className="space-y-4">
      <p role="status" className="text-sm text-muted-foreground">Last requested side: {lastOpened}</p>
      <div className="flex flex-wrap justify-center gap-3 py-12">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Popover key={side} onOpenChange={(open) => { if (open) setLastOpened(side); }}>
            <PopoverTrigger asChild><Button variant="outlined" size="sm">Open {side}</Button></PopoverTrigger>
            <PopoverContent side={side} align="center" sideOffset={8}>
              <p className="text-sm">Requested side: <strong>{side}</strong>.</p>
              <p className="text-sm text-muted-foreground">Radix may flip or shift to avoid viewport edges.</p>
            </PopoverContent>
          </Popover>
        ))}
      </div>
    </div>
  );
};
export default App;
