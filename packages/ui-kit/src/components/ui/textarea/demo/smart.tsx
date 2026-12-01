import * as React from "react";
import { Textarea } from "@plugmatica/ui-kit";

const App = () => {
  const countId = React.useId();
  const resizeId = React.useId();
  const [summary, setSummary] = React.useState("");

  return (
    <div className="flex max-w-md flex-col gap-6">
      <section className="flex flex-col gap-2">
        <label htmlFor={countId} className="text-sm font-medium text-foreground">
          Summary with an 80-character limit
        </label>
        <Textarea
          id={countId}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="Summarise the update…"
          showCount
          maxLength={80}
          rows={3}
        />
        <p className="text-xs text-muted-foreground">
          {80 - summary.length} characters remaining.
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <label htmlFor={resizeId} className="text-sm font-medium text-foreground">
          Notes that grow with each new line
        </label>
        <Textarea
          id={resizeId}
          defaultValue="Try adding several new lines."
          autoResize
          minRows={2}
          maxRows={6}
          placeholder="Add another line…"
        />
        <p className="text-xs text-muted-foreground">
          Auto-resize grows up to six rows, then scrolls; manual vertical resizing is disabled.
        </p>
      </section>
    </div>
  );
};

export default App;
