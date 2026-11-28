import * as React from "react";
import { Switch } from "@plugmatica/ui-kit";

const App = () => {
  const [email, setEmail] = React.useState(true);
  const [submitted, setSubmitted] = React.useState<string | null>(null);

  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        // Local preview only: a real app would persist this form setting.
        setSubmitted(email ? "Weekly digest selected" : "Weekly digest paused");
      }}
    >
      <Switch
        label="Email notifications"
        description="Send a weekly digest of activity in your workspace."
        checked={email}
        onCheckedChange={(checked) => {
          setEmail(checked);
          setSubmitted(null);
        }}
      />
      <button type="submit" className="pm-btn" data-variant="outlined" data-size="sm">
        Preview saved setting
      </button>
      <p className="text-sm text-muted-foreground" role="status">
        {submitted ?? "Choose a setting, then preview the form submission."}
      </p>
    </form>
  );
};

export default App;
