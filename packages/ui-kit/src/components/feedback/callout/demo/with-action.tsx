import { Button, Callout, Icons } from "@plugmatica/ui-kit";
import * as React from "react";

/** Both actions update only this example's local state. No application is updated. */
export default function CalloutActionDemo() {
  const [applied, setApplied] = React.useState(false);
  const [showDetails, setShowDetails] = React.useState(false);
  const detailsId = React.useId();

  return (
    <div style={{ display: "grid", gap: "var(--pm-space-2)" }}>
      <Callout
        variant={applied ? "success" : "info"}
        icon={applied ? <Icons.Check /> : <Icons.Info />}
        title={applied ? "Sample update applied" : "Sample update available"}
        description={applied
          ? "The example version changed locally. Your app has not been updated."
          : "Apply the sample version or read the local release notes."}
        actions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--pm-space-2)" }}>
            <Button size="sm" onClick={() => setApplied((value) => !value)}>
              {applied ? "Reset example" : "Apply sample update"}
            </Button>
            <Button
              size="sm"
              variant="text"
              aria-expanded={showDetails}
              aria-controls={detailsId}
              onClick={() => setShowDetails((value) => !value)}
            >
              {showDetails ? "Hide release notes" : "Show release notes"}
            </Button>
          </div>
        }
      />
      <p id={detailsId} hidden={!showDetails}>
        Local release notes: this sample version adds an example-only export option.
      </p>
      <p role="status">Sample version: {applied ? "updated" : "available"}.</p>
    </div>
  );
}
