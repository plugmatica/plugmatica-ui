import { TreeSelect, Stack, Typography } from "@plugmatica/ui-kit";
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
    <Stack width={320} gap="md">
      <TreeSelect
        aria-label="Dispatch assignment"
        treeData={treeData}
        value={value}
        onValueChange={setValue}
        allowParentSelection
        placeholder="Choose an operations group or region"
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Selected: {value ?? "none"}. Operations itself is selectable; the
        restricted region cannot be selected.
      </Typography.Text>
    </Stack>
  );
}
