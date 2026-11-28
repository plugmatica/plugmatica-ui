import { Button, Progress } from "@plugmatica/ui-kit";
import * as React from "react";

const TOTAL_CONTACTS = 12;

export default function ProgressLabelsDemo() {
  const [completed, setCompleted] = React.useState(3);

  return (
    <section className="flex flex-col gap-4" aria-label="Progress naming and custom maximum">
      <Progress
        value={completed}
        max={TOTAL_CONTACTS}
        label="Import contacts"
        showValue
      />
      <div className="flex flex-wrap items-center gap-4">
        <Progress
          type="circular"
          value={completed}
          max={TOTAL_CONTACTS}
          label={`${completed} / ${TOTAL_CONTACTS}`}
          aria-label="Contacts imported"
          size={80}
          thickness={4}
        />
        <p className="text-sm text-muted-foreground">
          The circular overlay displays a count. Its separate accessible name identifies the operation.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={completed === TOTAL_CONTACTS} onClick={() => setCompleted((value) => Math.min(TOTAL_CONTACTS, value + 3))}>
          Add 3 contacts
        </Button>
        <Button size="sm" variant="outlined" onClick={() => setCompleted(0)}>
          Start over
        </Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {completed} of {TOTAL_CONTACTS} sample contacts imported locally.
      </p>
    </section>
  );
}
