import { Input } from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  const [email, setEmail] = React.useState("");
  return (
    <div className="grid max-w-sm gap-2">
      <label htmlFor="input-basic-email" className="text-sm font-medium">Email address</label>
      <Input id="input-basic-email" type="email" name="email" autoComplete="email"
        placeholder="name@example.com" value={email}
        onChange={(event) => setEmail(event.target.value)} aria-describedby="input-basic-preview" />
      <p id="input-basic-preview" className="text-xs text-muted-foreground" role="status">
        {email ? `Current value: ${email}` : "Type to preview the controlled value."}
      </p>
    </div>
  );
}
