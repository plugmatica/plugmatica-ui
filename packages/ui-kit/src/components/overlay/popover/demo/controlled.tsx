/** External ownership via PopoverAnchor, not a second redundant trigger. */
import * as React from "react";
import { Button, Popover, PopoverAnchor, PopoverContent } from "@plugmatica/ui-kit";

const App = () => {
  const [open, setOpen] = React.useState(false);
  const anchorRef = React.useRef<HTMLButtonElement>(null);
  const [draft, setDraft] = React.useState("Receive notifications");
  const [applied, setApplied] = React.useState("None yet");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <Button ref={anchorRef} aria-haspopup="dialog" aria-expanded={open} aria-controls="preferences-popover" onClick={() => setOpen((value) => !value)}>
            {open ? "Hide preferences" : "Edit preferences"}
          </Button>
        </PopoverAnchor>
        <PopoverContent id="preferences-popover" align="start" onCloseAutoFocus={(event) => {
          // An Anchor is not a Radix Trigger; restore focus explicitly.
          event.preventDefault();
          anchorRef.current?.focus();
        }}>
          <form onSubmit={(event) => { event.preventDefault(); setApplied(draft); setOpen(false); }} className="grid gap-3">
            <label htmlFor="preferences-choice" className="text-sm font-medium">Notification preference</label>
            <select id="preferences-choice" className="rounded border p-2" value={draft} onChange={(event) => setDraft(event.target.value)}>
              <option>Receive notifications</option>
              <option>Do not disturb</option>
            </select>
            <Button type="submit" size="sm">Apply preference</Button>
          </form>
        </PopoverContent>
      </Popover>
      <p role="status" className="text-sm text-muted-foreground">Saved locally: {applied}; open: {String(open)}</p>
    </div>
  );
};
export default App;
