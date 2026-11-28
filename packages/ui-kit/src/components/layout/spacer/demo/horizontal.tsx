import { Badge, Button, Spacer } from "@plugmatica/ui-kit";
import * as React from "react";

const stages = ["Prepare", "Review", "Complete"] as const;

export default function HorizontalSpacerDemo() {
  const [step, setStep] = React.useState(1);

  return (
    <div className="flex flex-col gap-3 rounded-md border border-dashed border-border p-3">
      <p className="text-sm text-muted-foreground">
        A fixed, token-sized spacer separates related actions in a row.
      </p>
      <div className="flex min-w-0 items-center">
        <Button
          size="sm"
          variant="outlined"
          disabled={step === 0}
          onClick={() => setStep((current) => Math.max(0, current - 1))}
        >
          Previous
        </Button>
        <Spacer axis="x" size="md" />
        <Button
          size="sm"
          disabled={step === stages.length - 1}
          onClick={() => setStep((current) => Math.min(stages.length - 1, current + 1))}
        >
          Next
        </Button>
      </div>
      <div className="flex min-w-0 items-center rounded-md bg-muted/30 p-2">
        <span className="text-sm">Progress</span>
        {/* Flex growth is opt-in; the default Spacer has a fixed token width. */}
        <Spacer axis="x" className="flex-1" />
        <Badge variant="secondary">{step + 1} / {stages.length}</Badge>
      </div>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        Local preview: {stages[step]}
      </p>
    </div>
  );
}
