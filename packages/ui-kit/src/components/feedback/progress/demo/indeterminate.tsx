import { Button, Progress } from "@plugmatica/ui-kit";
import * as React from "react";

const stages = [
  { label: "Waiting for a progress estimate", value: undefined },
  { label: "Halfway through the sample operation", value: 50 },
  { label: "Sample operation completed", value: 100 },
] as const;

export default function IndeterminateProgressDemo() {
  const [stage, setStage] = React.useState(0);
  const current = stages[stage];

  return (
    <section className="flex flex-col gap-4" aria-label="Unknown and known progress states">
      <Progress value={current.value} label="Sample file preparation" showValue />
      <div className="flex items-center gap-4">
        <Progress type="circular" value={current.value} showValue size={48} aria-label="Sample file preparation" />
        <p role="status" className="text-sm text-muted-foreground">{current.label}</p>
      </div>
      <Button
        size="sm"
        onClick={() => setStage((currentStage) => (currentStage + 1) % stages.length)}
      >
        {stage === 2 ? "Restart sample" : "Advance sample state"}
      </Button>
      <p className="text-xs text-muted-foreground">
        With no value, progress is indeterminate and omits aria-valuenow. This is a local state demonstration.
      </p>
    </section>
  );
}
