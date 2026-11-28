import { Badge, Icons, List } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ListActionsDemo() {
  const [message, setMessage] = React.useState("Choose a row action.");
  return (
    <div className="space-y-2">
      <List
        aria-label="Plugin releases"
        items={[
          {
            id: "customers",
            title: "Customer Accounts",
            description: "plugmatica.customer-accounts · 1.0.0",
            metadata: <Badge variant="success">Active</Badge>,
            actions: [
              { key: "open", label: "Open", variant: "outlined", trailing: <Icons.ArrowRight aria-hidden="true" /> },
              { key: "inspect", label: "Inspect", variant: "text" },
            ],
          },
          { id: "locked", title: "Legacy connector", description: "Administrator access required", disabled: true,
            actions: [{ key: "open", label: "Open", variant: "outlined" }] },
        ]}
        onAction={(item, action) => setMessage(`${action.label}: ${item.title} (local only)`)}
      />
      <p role="status" className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
