import { Button, Input } from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  const [locked, setLocked] = React.useState(true);
  return (
    <div className="grid max-w-sm gap-3">
      <label htmlFor="input-disabled-name" className="grid gap-1 text-sm">
        Account name {locked ? "(disabled)" : "(editable)"}
        <Input id="input-disabled-name" defaultValue="Plugmatica demo" disabled={locked} />
      </label>
      <Button type="button" size="sm" variant="outlined" onClick={() => setLocked((value) => !value)}>
        {locked ? "Enable editing" : "Disable editing"}
      </Button>
      <label htmlFor="input-readonly-id" className="grid gap-1 text-sm">
        Reference ID (read-only)
        <Input id="input-readonly-id" defaultValue="PM-DEMO-1042" readOnly />
      </label>
      <p className="text-xs text-muted-foreground">
        Disabled fields cannot be edited or focused; read-only fields can still be focused and copied.
      </p>
    </div>
  );
}
