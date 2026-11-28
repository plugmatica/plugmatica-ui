import { TreeSelect } from "@plugmatica/ui-kit";
import * as React from "react";

const treeData = [
  {
    key: "operations",
    title: "Operations",
    children: [
      { key: "warehouse", title: "Warehouse" },
      { key: "transport", title: "Transport" },
      { key: "restricted", title: "Restricted region", disabled: true },
    ],
  },
];
export default function ParentTreeSelectDemo() {
  const [value, setValue] = React.useState<string>();
  return (
    <div className="max-w-xs space-y-3">
      <TreeSelect
        aria-label="Dispatch assignment"
        treeData={treeData}
        value={value}
        onValueChange={setValue}
        allowParentSelection
        placeholder="Choose an operations group or region"
      />
      <p role="status" className="text-sm text-muted-foreground">
        Selected: {value ?? "none"}. Operations itself is selectable;
        the restricted region cannot be selected.
      </p>
    </div>
  );
}
