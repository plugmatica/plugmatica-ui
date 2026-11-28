import { Kbd } from "@plugmatica/ui-kit";
import * as React from "react";

/** Kbd is a visual hint; the host button owns the action. */
export default function App() {
  const [message, setMessage] = React.useState("Choose an action to try the menu hints.");
  return (
    <div className="grid max-w-sm gap-3">
      <p className="text-sm text-muted-foreground">
        Display individual keys beside real actions. The keycaps do not register shortcuts themselves.
      </p>
      <div className="grid gap-2">
        <button type="button" className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => setMessage("The search panel would open here (demo only).")}
        >
          <span>Open search</span><Kbd aria-label="K key">K</Kbd>
        </button>
        <button type="button" className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => setMessage("The help panel would open here (demo only).")}
        >
          <span>Show help</span><Kbd aria-label="Question mark key">?</Kbd>
        </button>
      </div>
      <p className="text-sm text-muted-foreground" role="status">{message}</p>
    </div>
  );
}
