import { Button, Card, Spacer } from "@plugmatica/ui-kit";
import * as React from "react";

export default function VerticalSpacerDemo() {
  const [checks, setChecks] = React.useState(0);

  return (
    <Card title="Vertical spacing" className="max-w-lg">
      <p className="text-sm text-muted-foreground">
        Spacer defaults to the vertical (y) axis. Each size resolves through
        the shared layout spacing scale.
      </p>
      <Spacer size="sm" />
      <p className="text-sm">Small gap: the supporting release note stays close to its heading.</p>
      <Spacer size="md" />
      <Button size="sm" onClick={() => setChecks((count) => count + 1)}>
        Run local check
      </Button>
      <Spacer size="lg" />
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {checks === 0
          ? "No checks run yet."
          : `${checks} local ${checks === 1 ? "check" : "checks"} completed.`}
      </p>
    </Card>
  );
}
