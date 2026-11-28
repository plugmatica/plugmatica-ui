import { TreeSelect } from "@plugmatica/ui-kit";
import * as React from "react";

const treeData = [
  {
    title: "Engineering",
    key: "engineering",
    children: [
      { title: "Frontend", key: "frontend" },
      { title: "Backend", key: "backend" },
    ],
  },
  { title: "Operations", key: "operations" },
];

export default function BasicTreeSelectDemo() {
  const [value, setValue] = React.useState<string>();
  return (
    <div className="max-w-xs space-y-3">
      <label className="block text-sm font-medium" id="team-select-label">
        Team responsible
      </label>
      <TreeSelect
        treeData={treeData}
        value={value}
        onValueChange={setValue}
        aria-labelledby="team-select-label"
        placeholder="Choose a team"
      />
      <p role="status" className="text-sm text-muted-foreground">
        Controlled key: {value ?? "none"}
      </p>
    </div>
  );
}
