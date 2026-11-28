/** Semantic state colours and the public toast variant API. */
import * as React from "react";
import { AppToastProvider, Button, useToast } from "@plugmatica/ui-kit";

function Controls() {
  const { toast } = useToast();
  const [last, setLast] = React.useState("None");
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      {(["success", "warning", "info", "destructive"] as const).map((variant) => <Button key={variant} variant="outlined" size="sm" onClick={() => {
        toast({ id: `variant-${variant}`, variant, title: `${variant} notification`, description: "The accent communicates its semantic state." });
        setLast(variant);
      }}>{variant}</Button>)}
    </div>
    <p role="status" className="text-sm text-muted-foreground">Last variant: {last}.</p>
  </div>;
}
export default function App() { return <AppToastProvider><Controls /></AppToastProvider>; }
