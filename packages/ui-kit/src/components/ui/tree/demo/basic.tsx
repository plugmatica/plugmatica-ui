import { Tree } from "@plugmatica/ui-kit";
import * as React from "react";

const treeData = [
  {
    key: "project",
    title: "Project",
    children: [
      {
        key: "frontend",
        title: "Frontend",
        children: [
          { key: "app", title: "app.tsx" },
          { key: "tokens", title: "tokens.css" },
        ],
      },
      { key: "readme", title: "README.md" },
    ],
  },
];

export default function BasicTreeDemo() {
  const [selected, setSelected] = React.useState<string[]>([]);
  const [expanded, setExpanded] = React.useState<string[]>(["project", "frontend"]);

  return (
    <div className="max-w-md space-y-3">
      <p className="text-sm text-muted-foreground">
        Click a file or use the arrow keys to navigate; Enter or Space selects it.
      </p>
      <Tree
        aria-label="Project files"
        treeData={treeData}
        selectedKeys={selected}
        onSelectedKeysChange={setSelected}
        expandedKeys={expanded}
        onExpandedKeysChange={setExpanded}
      />
      <p role="status" className="text-sm">
        File: {selected[0] ?? "none"}; open folders: {expanded.join(", ") || "none"}
      </p>
    </div>
  );
}
