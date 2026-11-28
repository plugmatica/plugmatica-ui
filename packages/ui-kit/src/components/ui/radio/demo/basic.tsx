import * as React from "react";
import { Button, RadioGroup, Radio } from "@plugmatica/ui-kit";

/** Uncontrolled radio values participate in native form submission. */
export default function App() {
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(String(data.get("channel") ?? "none"));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <RadioGroup name="channel" defaultValue="email" aria-label="Preferred channel">
        <Radio value="email" label="Email" />
        <Radio value="sms" label="SMS" />
        <Radio value="push" label="Push notification" />
      </RadioGroup>
      <Button type="submit">Save preference locally</Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {submitted === null
          ? "Choose a channel, then submit the form."
          : `Submitted channel: ${submitted} (demo only)`}
      </p>
    </form>
  );
}
