import { TreeSelect } from "@plugmatica/ui-kit";
import * as React from "react";

const treeData = [
  {
    key: "warehouse",
    title: "Warehouse",
    children: [
      { key: "north-hub", title: "North hub" },
      { key: "central-hub", title: "Central hub" },
    ],
  },
  { key: "transport", title: "Transport" },
];

export default function DefaultTreeSelectDemo() {
  const [lastChange, setLastChange] = React.useState("No change yet");
  return (
    <div className="max-w-xs space-y-3">
      <TreeSelect
        aria-label="Shipping location"
        treeData={treeData}
        defaultValue="central-hub"
        onValueChange={setLastChange}
      />
      <p className="text-sm text-muted-foreground">
        Uncontrolled default: Central hub. Open the popup to see its expanded
        parent branch and selected row.
      </p>
      <p role="status" className="text-sm">Last selected key: {lastChange}</p>
    </div>
  );
}
