import * as React from "react";
import { Button, Radio, RadioGroup } from "@plugmatica/ui-kit";

/** Controlled choice, an unavailable option, and a disabled group. */
export default function App() {
  const [choice, setChoice] = React.useState("daily");
  const [disabled, setDisabled] = React.useState(false);

  return (
    <div className="space-y-3">
      <RadioGroup
        aria-label="Report delivery frequency"
        value={choice}
        onValueChange={setChoice}
        disabled={disabled}
      >
        <Radio value="daily" label="Daily digest" />
        <Radio value="weekly" label="Weekly digest" />
        <Radio
          value="monthly"
          label="Monthly digest"
          description="This option is unavailable in this demo."
          disabled
        />
      </RadioGroup>
      <Button type="button" variant="outlined" onClick={() => setDisabled((value) => !value)}>
        {disabled ? "Enable group" : "Disable group"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Current choice: {choice}. Group {disabled ? "disabled" : "enabled"}.
      </p>
    </div>
  );
}
