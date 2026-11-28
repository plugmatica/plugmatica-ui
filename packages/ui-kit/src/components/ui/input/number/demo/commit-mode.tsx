import { NumberInput } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [committed, setCommitted] = React.useState<number | null>(12);
  const [live, setLive] = React.useState<number | null>(12);
  return (
  <div className="flex flex-col gap-3 max-w-sm">
    <NumberInput
      placeholder='commitMode="commit" (updates on blur/enter/step)'
      aria-label="Commit on blur or Enter"
      value={committed}
      onValueChange={setCommitted}
      commitMode="commit"
      min={0}
      max={100}
      step={1}
    />

    <NumberInput
      placeholder='commitMode="change" (updates while typing)'
      aria-label="Live numeric changes"
      value={live}
      onValueChange={setLive}
      commitMode="change"
      min={0}
      max={100}
      step={1}
    />
    <p role="status" className="text-sm text-muted-foreground">
      Committed: {committed ?? "empty"}; live: {live ?? "empty"}. Type, then press Enter or blur the first field to compare.
    </p>
  </div>
  );
};

export default App;
