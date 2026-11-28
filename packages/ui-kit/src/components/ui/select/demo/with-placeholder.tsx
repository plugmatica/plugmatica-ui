import * as React from "react";
import { Button, Select } from "@plugmatica/ui-kit";

const fruitOptions = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "orange", label: "Orange" },
];

export default function App() {
  const [fruit, setFruit] = React.useState("");
  const [validated, setValidated] = React.useState(false);
  const labelId = React.useId();
  const errorId = React.useId();
  const showError = validated && !fruit;

  return (
    <div className="grid max-w-sm gap-3">
      <span id={labelId} className="text-sm font-medium">Preferred fruit (required)</span>
      <Select
        value={fruit}
        onValueChange={(next) => { setFruit(next); setValidated(false); }}
        placeholder="Choose a fruit"
        options={fruitOptions}
        required
        aria-labelledby={labelId}
        aria-describedby={showError ? errorId : undefined}
        triggerProps={{ "aria-invalid": showError || undefined }}
      />
      {showError ? <p id={errorId} role="alert" className="text-sm text-destructive">Choose a fruit before continuing.</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setValidated(true)}>Validate selection</Button>
        <Button type="button" variant="outlined" color="default" onClick={() => { setFruit(""); setValidated(false); }}>Reset to placeholder</Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {fruit && validated ? `Ready: ${fruit}` : fruit ? `Selected: ${fruit}` : "No selection yet"}
      </p>
    </div>
  );
}
