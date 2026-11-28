"use client";

import * as React from "react";
import {
  Sheet, SheetBody, SheetContent, SheetClose, SheetDescription,
  SheetHeader, SheetTitle, SheetTrigger, SheetFooter,
  Button, Input, Stack,
} from "@plugmatica/ui-kit";

/** A local draft workflow: opening, editing, validating, and confirming. */
const App = () => {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [host, setHost] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [error, setError] = React.useState("");
  const [created, setCreated] = React.useState("");

  const createDraft = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !host.trim()) {
      setError("Connection name and host are required.");
      return;
    }
    setCreated(`${name.trim()} (${host.trim()})`);
    setError("");
    setOpen(false);
  };

  return (
    <div className="space-y-3">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button size="sm">Create connection</Button>
        </SheetTrigger>
        <SheetContent side="right" size="lg" closeButton>
          <SheetHeader>
            <SheetTitle>Create connection</SheetTitle>
            <SheetDescription>
              Configure a local draft. No data is sent to a server.
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={createDraft} className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
            <SheetBody>
              <Stack gap="md" align="stretch">
                <label htmlFor="demo-connection-name" className="text-sm font-medium">Connection name</label>
                <Input
                  id="demo-connection-name"
                  value={name}
                  aria-invalid={Boolean(error && !name.trim())}
                  aria-describedby={error ? "demo-connection-error" : undefined}
                  onChange={(event) => { setName(event.target.value); setError(""); }}
                  placeholder="Production reporting"
                />
                <label htmlFor="demo-connection-host" className="text-sm font-medium">Host</label>
                <Input
                  id="demo-connection-host"
                  value={host}
                  aria-invalid={Boolean(error && !host.trim())}
                  aria-describedby={error ? "demo-connection-error" : undefined}
                  onChange={(event) => { setHost(event.target.value); setError(""); }}
                  placeholder="reports.example.com"
                />
                <label htmlFor="demo-connection-username" className="text-sm font-medium">Username (optional)</label>
                <Input
                  id="demo-connection-username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="reporter"
                />
                {error && <p id="demo-connection-error" role="alert" className="text-sm text-destructive">{error}</p>}
              </Stack>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button type="button" variant="outlined" size="sm">Cancel</Button>
              </SheetClose>
              <Button type="submit" size="sm">Create draft</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
      {created && <p role="status" className="text-sm">Created local draft: {created}. This example does not persist changes.</p>}
    </div>
  );
};

export default App;
