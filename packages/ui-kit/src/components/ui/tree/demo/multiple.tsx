import { Stack, Typography, Button, Tree } from "@plugmatica/ui-kit";
import * as React from "react";

const treeData = [
  {
    key: "permissions",
    title: "Plugin permissions",
    children: [
      { key: "view", title: "View reports" },
      { key: "edit", title: "Edit dashboards" },
      { key: "billing", title: "Manage billing", disabled: true },
      { key: "audit", title: "Read audit log" },
    ],
  },
];

export default function MultipleTreeDemo() {
  const [selected, setSelected] = React.useState<string[]>(["view"]);
  return (
    <Stack gap="md" width={448}>
      <Tree
        aria-label="Permission selection"
        treeData={treeData}
        defaultExpandAll
        multiple
        selectedKeys={selected}
        onSelectedKeysChange={setSelected}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {selected.length} enabled permissions selected:{" "}
        {selected.join(", ") || "none"}. Billing is locked.
      </Typography.Text>
      <Stack direction="row" wrap>
        <Button variant="outlined" size="sm" onClick={() => setSelected([])}>
          Clear permissions
        </Button>
      </Stack>
    </Stack>
  );
}
