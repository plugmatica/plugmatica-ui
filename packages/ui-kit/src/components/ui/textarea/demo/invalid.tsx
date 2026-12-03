import * as React from "react";
import { Textarea, Stack, Typography } from "@plugmatica/ui-kit";

const App = () => {
  const fieldId = React.useId();
  const hintId = React.useId();
  const [feedback, setFeedback] = React.useState("Not detailed enough");
  const [touched, setTouched] = React.useState(false);
  const isReady = feedback.length >= 20;

  return (
    <Stack width={448} gap="sm">
      <Typography.Text as="label" size="sm" weight="medium" htmlFor={fieldId}>
        Feedback
      </Typography.Text>
      <Typography.Text id={hintId} as="p" size="xs" color="muted">
        Enter at least 20 characters; leave the field to see its validation
        message.
      </Typography.Text>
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
        <Typography.Text role="status" as="p" size="xs" color="success">
          Minimum length met. The error state has cleared.
        </Typography.Text>
      )}
    </Stack>
  );
};

export default App;
