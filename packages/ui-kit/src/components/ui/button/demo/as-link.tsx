import { Button } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonAsLinkDemo() {
  const [lastAction, setLastAction] = useState("No button action yet");
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="link" onClick={() => setLastAction("Help opened (local demo)")}>
          Help (button action)
        </Button>
        <Button variant="link" color="destructive" onClick={() => setLastAction("Delete confirmation requested (local demo)")}>
          Delete (button action)
        </Button>
      </div>
      <p role="status" aria-live="polite">{lastAction}</p>
      <Button asChild variant="outlined">
        <a href="#button-link-example-target">Jump to example details (real anchor)</a>
      </Button>
      <p id="button-link-example-target" tabIndex={-1}>
        Anchor destination: the <code>asChild</code> button renders an actual link with a working fragment target.
      </p>
    </div>
  );
}
