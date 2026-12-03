import { TreeSelect, Stack, Typography } from "@plugmatica/ui-kit";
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
    <Stack width={320} gap="md">
      <Typography.Text
        as="label"
        size="sm"
        weight="medium"
        id="team-select-label"
      >
        Team responsible
      </Typography.Text>
      <TreeSelect
        treeData={treeData}
        value={value}
        onValueChange={setValue}
        aria-labelledby="team-select-label"
        placeholder="Choose a team"
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Controlled key: {value ?? "none"}
      </Typography.Text>
    </Stack>
  );
}
