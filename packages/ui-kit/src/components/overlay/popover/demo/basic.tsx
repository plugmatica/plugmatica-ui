/** A simple uncontrolled popover with real, locally editable content. */
import * as React from "react";
import { Popover, PopoverTrigger, PopoverContent, Button, Input } from "@plugmatica/ui-kit";

const App = () => {
  const [width, setWidth] = React.useState("100%");
  const [height, setHeight] = React.useState("25px");
  return (
    <div className="space-y-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outlined">Edit layer dimensions</Button>
        </PopoverTrigger>
        <PopoverContent align="start">
          <div className="grid gap-3">
            <div>
              <h4 className="font-medium">Layer dimensions</h4>
              <p className="text-sm text-muted-foreground">Values update the local preview below.</p>
            </div>
            <label className="grid gap-1 text-sm" htmlFor="popover-layer-width">
              Width
              <Input id="popover-layer-width" value={width} onChange={(event) => setWidth(event.target.value)} />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="popover-layer-height">
              Height
              <Input id="popover-layer-height" value={height} onChange={(event) => setHeight(event.target.value)} />
            </label>
          </div>
        </PopoverContent>
      </Popover>
      <p role="status" className="text-sm text-muted-foreground">Draft layer: {width || "—"} × {height || "—"} (local preview only)</p>
    </div>
  );
};
export default App;
