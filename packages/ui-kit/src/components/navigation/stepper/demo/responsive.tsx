import { Button, Stepper } from "@plugmatica/ui-kit";
import { useState } from "react";

const stages = [
  { title: "Customer details", description: "Identity and legal information" },
  { title: "Operations", description: "Warehouses, transport, service rules" },
  { title: "Connectivity", description: "Credentials and channel verification" },
  { title: "Activation", description: "Approval and production readiness" },
];

/** Container queries follow the Stepper width, not the browser viewport. */
export default function StepperResponsiveDemo() {
  const [narrow, setNarrow] = useState(true);

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Button variant={narrow ? "solid" : "outlined"} onClick={() => setNarrow(true)}>Narrow container</Button>
        <Button variant={narrow ? "outlined" : "solid"} onClick={() => setNarrow(false)}>Available width</Button>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {narrow ? "Constrained to a small container; steps stack." : "Using available width; steps align horizontally when the container is wider than 40rem."}
      </p>
      <div className={narrow ? "w-full max-w-sm" : "w-full"}>
        <Stepper items={stages} value={1} aria-label="Responsive activation progress" />
      </div>
    </div>
  );
}
