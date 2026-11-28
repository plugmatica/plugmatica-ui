import { Button, Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const permissions = [
  { key: "create", title: "Create and update customers" },
  { key: "delete", title: "Delete customers" },
  { key: "manage", title: "Manage customer documents" },
  { key: "read", title: "Read customer records" },
];

export default function TransferResponsiveDemo() {
  const [narrow, setNarrow] = React.useState(true);
  return (
    <div className="grid gap-3">
      <Button variant="outlined" size="sm" onClick={() => setNarrow((value) => !value)}>
        {narrow ? "Show wide container" : "Show narrow container"}
      </Button>
      <p role="status" className="text-sm text-muted-foreground">
        {narrow ? "Narrow" : "Wide"} container; the arrow controls point down/up when the panels stack.
      </p>
      <div style={{ width: narrow ? 380 : 760, maxWidth: "100%" }}>
        <Transfer dataSource={permissions} defaultValue={["read"]}
          titles={["Available", "Assigned"]} />
      </div>
    </div>
  );
}
