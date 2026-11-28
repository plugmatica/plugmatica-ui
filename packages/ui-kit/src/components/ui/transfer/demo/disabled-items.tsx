import { Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const permissions = [
  { key: "read", title: "Read customer records" },
  { key: "write", title: "Edit customer records" },
  { key: "admin", title: "Organization administrator (locked)", disabled: true },
];

export default function TransferDisabledItemsDemo() {
  const [assigned, setAssigned] = React.useState<string[]>(["read"]);
  return (
    <div className="grid gap-3">
      <Transfer dataSource={permissions} value={assigned} onValueChange={setAssigned}
        titles={["Available permissions", "Assigned permissions"]} />
      <p role="status" className="text-sm text-muted-foreground">
        Administrator remains locked. Assigned: {assigned.length ? assigned.join(", ") : "none"}.
      </p>
    </div>
  );
}
