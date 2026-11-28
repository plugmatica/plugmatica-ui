import { Button, Progress } from "@plugmatica/ui-kit";
import * as React from "react";

const TOTAL_BATCHES = 5;

export default function LinearProgressDemo() {
  const [completed, setCompleted] = React.useState(2);
  const isComplete = completed === TOTAL_BATCHES;

  return (
    <section className="flex flex-col gap-3" aria-label="Batch import preview">
      <Progress
        value={completed}
        max={TOTAL_BATCHES}
        color={isComplete ? "success" : "primary"}
        label={`Importing sample batches: ${completed} of ${TOTAL_BATCHES}`}
        showValue
      />
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={isComplete}
          onClick={() => setCompleted((current) => Math.min(current + 1, TOTAL_BATCHES))}
        >
          Complete next batch
        </Button>
        <Button size="sm" variant="outlined" onClick={() => setCompleted(0)}>
          Reset example
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {isComplete
          ? "All five sample batches completed locally."
          : `${TOTAL_BATCHES - completed} sample batches remaining. No import is running.`}
      </p>
    </section>
  );
}
