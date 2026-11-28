/** Basic notification and actionable recovery (simulated locally). */
import * as React from "react";
import { AppToastProvider, useToast, Button, Icons } from "@plugmatica/ui-kit";

function Controls() {
  const { toast, dismiss } = useToast();
  const [lastAction, setLastAction] = React.useState("No action yet");
  const showError = () => {
    const id = toast({
      id: "basic-error", variant: "destructive", title: "Upload failed",
      description: "This is a local demo: no upload was attempted.",
      actions: <Button variant="outlined" size="sm" onClick={() => {
        dismiss(id); setLastAction("Retry simulated locally");
      }}>Retry locally</Button>,
    });
    setLastAction("Failure notification shown");
  };
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <Button variant="outlined" onClick={() => {
        toast({ id: "basic-confirmation", title: "Draft saved", description: "Local demo confirmation", icon: <Icons.Check aria-hidden="true" /> });
        setLastAction("Local draft saved");
      }}>Show confirmation</Button>
      <Button variant="outlined" onClick={showError}>Show recoverable error</Button>
    </div>
    <p role="status" className="text-sm text-muted-foreground">{lastAction}</p>
  </div>;
}
export default function App() { return <AppToastProvider><Controls /></AppToastProvider>; }
