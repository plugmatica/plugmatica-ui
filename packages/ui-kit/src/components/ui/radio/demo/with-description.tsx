import * as React from "react";
import { Button, RadioGroup, Radio } from "@plugmatica/ui-kit";

/** Visible help, external help and a narrow RTL layout. */
export default function App() {
  const [choice, setChoice] = React.useState("important");
  const [rtl, setRtl] = React.useState(false);
  const hintId = React.useId();

  return (
    <div className="grid max-w-xs gap-3">
      <Button type="button" variant="outlined" onClick={() => setRtl((v) => !v)}>
        {rtl ? "Switch to LTR" : "Preview RTL descriptions"}
      </Button>
      <div dir={rtl ? "rtl" : "ltr"}>
        <RadioGroup aria-label="Notification level" value={choice} onValueChange={setChoice}>
          <Radio value="all" label="Everything" description="Receive every notification." />
          <Radio value="important" label="Only important"
            description="Receive high-priority and security updates, including unusually long notification subjects and account identifiers."
            aria-describedby={hintId} />
          <Radio value="none" label="None" description="Do not send notifications." />
        </RadioGroup>
        <p id={hintId} className="mt-2 text-sm text-muted-foreground">
          Important notices can still arrive during quiet hours.
        </p>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Selected level: {choice} (local preview only). Direction: {rtl ? "RTL" : "LTR"}.
      </p>
    </div>
  );
}
