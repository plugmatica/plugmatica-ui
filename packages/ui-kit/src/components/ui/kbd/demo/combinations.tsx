import { Kbd } from "@plugmatica/ui-kit";
import * as React from "react";

/** The focused example container, not Kbd, listens for the keyboard. */
export default function App() {
  const [last, setLast] = React.useState("No shortcut used yet.");
  const handleShortcut = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === "k" && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      setLast("Control/Command + K detected in this demo.");
    } else if (event.altKey && key === "j" && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      setLast("Alt + J detected in this demo.");
    } else if (event.shiftKey && key === "j" && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      setLast("Shift + J detected in this demo.");
    }
  };

  return (
    <div className="grid max-w-lg gap-3">
      <p className="text-sm text-muted-foreground">
        Tab into the practice area, then use a displayed combination. Some browser/OS shortcuts may be reserved.
      </p>
      <div role="group" tabIndex={0} aria-label="Keyboard shortcut practice" onKeyDown={handleShortcut}
        className="grid gap-3 rounded-md border border-border p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm">Default separator:</span>
          <Kbd aria-label="Control or Command plus K">Ctrl+K</Kbd>
          <Kbd>Alt+J</Kbd>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm">Custom separator:</span>
          <Kbd separator="-" aria-label="Shift plus J">Shift-J</Kbd>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm">Empty separator (one key):</span>
          <Kbd separator="" aria-label="One shortcut key">FnKey</Kbd>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm">Manual child markup:</span>
          <Kbd autoParse={false} aria-label="Shift plus J">
            <kbd className="pm-kbd-key">Shift</kbd>
            <span className="pm-kbd-separator" aria-hidden="true">+</span>
            <kbd className="pm-kbd-key">J</kbd>
          </Kbd>
        </div>
      </div>
      <p className="text-sm text-muted-foreground" role="status">{last}</p>
    </div>
  );
}
