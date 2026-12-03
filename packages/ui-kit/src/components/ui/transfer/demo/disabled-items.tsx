import { Transfer, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const permissions = [
  { key: "read", title: "Read customer records" },
  { key: "write", title: "Edit customer records" },
  {
    key: "admin",
    title: "Organization administrator (locked)",
    disabled: true,
  },
];

export default function TransferDisabledItemsDemo() {
  const [assigned, setAssigned] = React.useState<string[]>(["read"]);
  return (
    <Stack shrink gap="md">
      <Transfer
        dataSource={permissions}
        value={assigned}
        onValueChange={setAssigned}
        titles={["Available permissions", "Assigned permissions"]}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Administrator remains locked. Assigned:{" "}
        {assigned.length ? assigned.join(", ") : "none"}.
      </Typography.Text>
    </Stack>
  );
}
