/** Persistent notification life cycle, individual and batch dismissal. */
import * as React from "react";
import { AppToastProvider, Button, useToast } from "@plugmatica/ui-kit";

function Controls() {
  const { toast, dismiss, toasts } = useToast();
  const [lastId, setLastId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState("No persistent toast created");
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => {
        const id = toast({ title: "Persistent notification", description: "Stays open until dismissed", duration: 0 });
        setLastId(id); setFeedback("Persistent toast added");
      }}>Add persistent toast</Button>
      <Button variant="outlined" disabled={!lastId || !toasts.some((item) => item.id === lastId)} onClick={() => {
        if (lastId) dismiss(lastId);
        setFeedback("Latest notification dismissed");
      }}>Dismiss latest</Button>
      <Button variant="outlined" disabled={!toasts.length} onClick={() => { dismiss(); setFeedback("All notifications dismissed"); }}>Dismiss all</Button>
    </div>
    <p role="status" className="text-sm text-muted-foreground">Active toasts: {toasts.length}. {feedback}</p>
  </div>;
}
export default function App() { return <AppToastProvider><Controls /></AppToastProvider>; }
