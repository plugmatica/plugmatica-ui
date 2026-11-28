import { Button, Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const modules = [
  { key: "home", title: "Home" },
  { key: "reports", title: "Reports" },
  { key: "admin", title: "Administration" },
];

export default function TransferDisabledDemo() {
  const [locked, setLocked] = React.useState(true);
  const [enabled, setEnabled] = React.useState(["home"]);
  return (
    <div className="grid gap-3">
      <Button size="sm" variant="outlined" onClick={() => setLocked((value) => !value)}>
        {locked ? "Unlock editing" : "Lock editing"}
      </Button>
      <Transfer dataSource={modules} disabled={locked} value={enabled} onValueChange={setEnabled}
        titles={["Available", "Enabled"]} />
      <p role="status" className="text-sm text-muted-foreground">
        {locked ? "All checkboxes and transfer actions are disabled." : "Editing enabled; select a module to transfer it."}
      </p>
    </div>
  );
}
