import * as React from "react";
import { Textarea } from "@plugmatica/ui-kit";

const App = () => {
  const fieldId = React.useId();
  const hintId = React.useId();
  const [feedback, setFeedback] = React.useState("Not detailed enough");
  const [touched, setTouched] = React.useState(false);
  const isReady = feedback.length >= 20;

  return (
    <div className="flex max-w-md flex-col gap-2">
      <label className="text-sm font-medium text-foreground" htmlFor={fieldId}>
        Feedback
      </label>
      <p id={hintId} className="text-xs text-muted-foreground">
        Enter at least 20 characters; leave the field to see its validation message.
      </p>
      <Textarea
        id={fieldId}
        value={feedback}
        onChange={(event) => setFeedback(event.target.value)}
        onBlur={() => setTouched(true)}
        minLength={20}
        aria-describedby={hintId}
        placeholder="Describe what happened…"
      />
      {touched && isReady && (
        <p role="status" className="text-xs text-success">
          Minimum length met. The error state has cleared.
        </p>
      )}
    </div>
  );
};

export default App;
