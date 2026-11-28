"use client";

import * as React from "react";
import { Button, Slider } from "@plugmatica/ui-kit";

const App: React.FC = () => {
  const [draft, setDraft] = React.useState([20]);
  const [committed, setCommitted] = React.useState(20);
  return (
    <div className="max-w-sm space-y-7">
      <div className="space-y-2">
        <p className="text-sm font-medium">Step by 10 and release to commit</p>
        <Slider
          aria-label="Alert threshold"
          value={draft}
          onValueChange={setDraft}
          onValueCommit={(value) => setCommitted(value[0])}
          min={0}
          max={100}
          step={10}
        />
        <p role="status" className="text-sm text-muted-foreground">
          Preview: {draft[0]}%; last committed locally: {committed}%
        </p>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => { setDraft([20]); setCommitted(20); }}
        >
          Reset threshold
        </Button>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Disabled for read-only policy</p>
        <Slider aria-label="Read-only limit" defaultValue={[40]} disabled />
        <p className="text-sm text-muted-foreground">The disabled thumb cannot be dragged or changed with the keyboard.</p>
      </div>
    </div>
  );
};

export default App;
