import * as React from "react";
import { Button, Checkbox, Collapsible } from "@plugmatica/ui-kit";

export default function CollapsibleDisabledDemo() {
  const [enabled, setEnabled] = React.useState(false);
  return (
    <div className="w-full max-w-md space-y-3">
      <Checkbox
        label="Allow advanced details"
        checked={enabled}
        onCheckedChange={(next) => setEnabled(next === true)}
      />
      <Collapsible
        disabled={!enabled}
        trigger={<Button variant="outlined" disabled={!enabled}>Advanced details</Button>}
      >
        <p className="pt-3 text-sm">Details become available when the option above is enabled.</p>
      </Collapsible>
      <p role="status" className="text-sm text-muted-foreground">
        {enabled ? "Disclosure enabled." : "Disclosure unavailable until enabled."}
      </p>
    </div>
  );
}
