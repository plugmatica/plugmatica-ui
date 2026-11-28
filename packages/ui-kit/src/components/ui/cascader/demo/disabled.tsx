import { Button, Cascader } from "@plugmatica/ui-kit";
import * as React from "react";

const options = [{ label: "Operations", value: "operations", children: [{ label: "North site", value: "north" }] }];
export default function CascaderDisabledDemo() {
  const [locked, setLocked] = React.useState(true);
  const [path, setPath] = React.useState<string[]>([]);
  return (
    <div className="max-w-sm space-y-3">
      <Cascader disabled={locked} options={options} placeholder="Choose a site" onValueChange={setPath} />
      <Button size="sm" variant="outlined" onClick={() => setLocked((value) => !value)}>
        {locked ? "Enable site selection" : "Lock site selection"}
      </Button>
      <p role="status">{locked ? "Control locked: the popup cannot open." : "Control unlocked."} Selected: {path.join(" / ") || "None"}.</p>
    </div>
  );
}
