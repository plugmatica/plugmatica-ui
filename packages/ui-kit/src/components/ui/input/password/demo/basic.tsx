import { PasswordInput } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [password, setPassword] = React.useState("");
  return (
    <div className="grid w-full max-w-sm gap-2">
      <label htmlFor="demo-password" className="text-sm font-medium">New password</label>
      <PasswordInput
        id="demo-password"
        autoComplete="new-password"
        placeholder="Enter a password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <p role="status" className="text-sm opacity-70">{password.length} characters entered locally. Use the eye button to reveal or hide.</p>
    </div>
  );
};

export default App;
