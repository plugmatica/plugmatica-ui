import { Button, Stepper } from "@plugmatica/ui-kit";
import { useState } from "react";

const stages = [
  { key: "details", title: "Details", description: "Contact and company details" },
  { key: "delivery", title: "Delivery", description: "Select a delivery address" },
  { key: "confirm", title: "Confirm", description: "Review before submitting" },
];

/** A local-only sequential workflow; no order is submitted by this example. */
export default function StepperBasicDemo() {
  const [current, setCurrent] = useState(0);
  const items = stages.map((stage, index) => ({
    ...stage,
    // Prevent skipping ahead in this sequential example; earlier stages remain revisitable.
    disabled: index > current + 1,
  }));

  return (
    <div className="flex w-full flex-col gap-6">
      <Stepper items={items} value={current} onValueChange={setCurrent} aria-label="Checkout progress" />
      <section className="rounded-md border border-border p-4" aria-live="polite">
        <p className="font-medium">{stages[current].title}</p>
        <p className="text-sm text-muted-foreground">{stages[current].description}. This is a local demo step, not a saved order.</p>
      </section>
      <div className="flex flex-wrap gap-3">
        <Button variant="outlined" disabled={current === 0} onClick={() => setCurrent((step) => Math.max(0, step - 1))}>Previous</Button>
        <Button color="primary" disabled={current === stages.length - 1} onClick={() => setCurrent((step) => Math.min(stages.length - 1, step + 1))}>Next step</Button>
      </div>
    </div>
  );
}
