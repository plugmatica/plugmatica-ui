import { Stack, Typography, Tree } from "@plugmatica/ui-kit";
import * as React from "react";

const treeData = [
  {
    key: "platform",
    title: "Platform team",
    children: [
      { key: "runtime", title: "Runtime team" },
      { key: "plugins", title: "Plugins team" },
    ],
  },
  { key: "docs", title: "Documentation team" },
];

export default function ParentSelectionTreeDemo() {
  const [selected, setSelected] = React.useState<string[]>(["platform"]);
  return (
    <Stack gap="md" width={448}>
      <Typography.Text as="p" size="sm" color="muted">
        Parent rows can be selected when allowParentSelection is enabled; the
        chevron still expands or collapses the branch.
      </Typography.Text>
      <Tree
        aria-label="Team owner"
        treeData={treeData}
        defaultExpandAll
        allowParentSelection
        selectedKeys={selected}
        onSelectedKeysChange={setSelected}
      />
      <Typography.Text as="p" size="sm" role="status">
        Assigned owner: {selected[0] ?? "none"}
      </Typography.Text>
    </Stack>
  );
}
