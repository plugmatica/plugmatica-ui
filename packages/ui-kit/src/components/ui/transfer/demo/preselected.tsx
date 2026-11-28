import { Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const items = ["Orders", "Inventory", "Invoices", "Customers", "Reports"].map((title, index) => ({
  key: String(index), title,
}));

export default function TransferPreselectedDemo() {
  // Intentionally omit `value`: the component owns its target state.
  const [latest, setLatest] = React.useState<string[]>(["1", "4"]);
  return (
    <div className="grid gap-3">
      <Transfer dataSource={items} defaultValue={["1", "4"]} onValueChange={setLatest}
        titles={["Available modules", "Initially enabled modules"]} />
      <p role="status" className="text-sm text-muted-foreground">
        Uncontrolled target keys (last reported): {latest.join(", ") || "none"}.
      </p>
    </div>
  );
}
