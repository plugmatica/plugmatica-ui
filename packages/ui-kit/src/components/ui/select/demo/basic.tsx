import * as React from "react";
import { Button, Select } from "@plugmatica/ui-kit";

const options = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Follow system" },
];

export default function App() {
  const triggerId = React.useId();
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("theme");
    setSubmitted(options.find((option) => option.value === value)?.label ?? "None");
  }

  return (
    <form className="grid max-w-sm gap-3" onSubmit={handleSubmit}>
      <label htmlFor={triggerId} className="text-sm font-medium">Theme preference</label>
      <Select
        name="theme"
        defaultValue="system"
        options={options}
        triggerProps={{ id: triggerId }}
        aria-label="Theme preference"
      />
      <Button type="submit">Save locally</Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {submitted ? `Form submitted: ${submitted}` : "Choose a theme and submit the sample form."}
      </p>
    </form>
  );
}
