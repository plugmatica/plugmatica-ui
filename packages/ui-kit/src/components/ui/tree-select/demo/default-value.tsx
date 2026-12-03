import { TreeSelect, Stack, Typography } from "@plugmatica/ui-kit";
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
    <Stack width={320} gap="md">
      <TreeSelect
        aria-label="Shipping location"
        treeData={treeData}
        defaultValue="central-hub"
        onValueChange={setLastChange}
      />
      <Typography.Text as="p" size="sm" color="muted">
        Uncontrolled default: Central hub. Open the popup to see its expanded
        parent branch and selected row.
      </Typography.Text>
      <Typography.Text as="p" size="sm" role="status">
        Last selected key: {lastChange}
      </Typography.Text>
    </Stack>
  );
}
