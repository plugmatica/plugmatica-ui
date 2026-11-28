import { Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const modules = Array.from({ length: 20 }, (_, index) => ({
  key: `module-${index + 1}`,
  title: `Module ${index + 1}`,
}));

export default function TransferBasicDemo() {
  const [enabled, setEnabled] = React.useState<string[]>([]);
  return (
    <div className="grid gap-3">
      <Transfer dataSource={modules} value={enabled} onValueChange={setEnabled}
        titles={["Available modules", "Enabled modules"]} />
      <p role="status" className="text-sm text-muted-foreground">
        {enabled.length} of {modules.length} modules enabled. Select a checkbox, then use the arrow button between lists.
      </p>
    </div>
  );
}
