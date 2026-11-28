import { Button, Input } from "@plugmatica/ui-kit";
import * as React from "react";

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function App() {
  const [email, setEmail] = React.useState("alex@");
  const [submitted, setSubmitted] = React.useState(false);
  const invalid = submitted && !isEmail(email);
  const valid = submitted && !invalid;
  return (
    <form className="grid max-w-sm gap-2" noValidate onSubmit={(event) => {
      event.preventDefault();
      setSubmitted(true);
    }}>
      <label htmlFor="input-email-validation" className="text-sm font-medium">Contact email</label>
      <Input id="input-email-validation" type="email" value={email}
        onChange={(event) => setEmail(event.target.value)} invalid={invalid}
        aria-describedby={invalid ? "input-email-error" : "input-email-help"} />
      {invalid ? (
        <p id="input-email-error" className="text-sm text-destructive" role="alert">
          Enter an email address such as alex@example.com.
        </p>
      ) : (
        <p id="input-email-help" className="text-sm text-muted-foreground">
          Submit to validate; then edit the value to correct an error.
        </p>
      )}
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm">Validate email</Button>
        {valid && <span className="text-sm text-success" role="status">Email format is valid.</span>}
      </div>
    </form>
  );
}
