import { PasswordInput } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="grid w-full max-w-sm gap-4">
    <div className="grid gap-2">
      <label htmlFor="password-disabled" className="text-sm font-medium">Locked account</label>
      <PasswordInput id="password-disabled" disabled defaultValue="not-a-real-secret" />
      <p className="text-xs opacity-70">Disabled: neither typing nor revealing is available.</p>
    </div>
    <div className="grid gap-2">
      <label htmlFor="password-readonly" className="text-sm font-medium">Read-only preview</label>
      <PasswordInput id="password-readonly" readOnly defaultValue="sample-only" />
      <p className="text-xs opacity-70">Read-only: cannot edit, but the visibility control remains usable.</p>
    </div>
  </div>
);

export default App;
