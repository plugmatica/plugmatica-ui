"use client";

import * as React from "react";
import { Button, Spinner } from "@plugmatica/ui-kit";

/** Locally simulated workflow: use a visible label to name a status spinner. */
export default function App() {
  const [busy, setBusy] = React.useState(true);
  const labelId = React.useId();

  return (
    <div className="space-y-3">
      <Button type="button" size="sm" variant="outlined" onClick={() => setBusy((value) => !value)}>
        {busy ? "Finish sample sync" : "Restart sample sync"}
      </Button>
      <section className="rounded-md border border-border p-3" aria-label="Sample records" aria-busy={busy}>
        {busy ? (
          <div className="flex items-center gap-2">
            <Spinner aria-labelledby={labelId} />
            <span id={labelId}>Synchronising sample records</span>
          </div>
        ) : (
          <p role="status">Sample records are ready.</p>
        )}
      </section>
      <p className="text-xs text-muted-foreground">
        A labelled spinner has role=status; unlike the decorative spinner, it is available to assistive technology. This example performs no network request.
      </p>
    </div>
  );
}
