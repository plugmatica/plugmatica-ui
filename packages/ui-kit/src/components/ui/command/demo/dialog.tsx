import { Button, CommandDialog } from "@plugmatica/ui-kit";
import { Calculator, Calendar, CreditCard, Settings, Smile, User } from "lucide-react";
import * as React from "react";

const App = () => {
  const [open, setOpen] = React.useState(false);
  const [chosen, setChosen] = React.useState("None");
  React.useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, []);
  const choice = (label: string, icon: React.ReactNode) => ({
    label,
    icon,
    onSelect: () => { setChosen(label); setOpen(false); },
  });
  const groups = [
    { heading: "Suggestions", items: [choice("Calendar", <Calendar />), choice("Search Emoji", <Smile />), choice("Calculator", <Calculator />)] },
    { heading: "Settings", items: [choice("Profile", <User />), choice("Billing", <CreditCard />), choice("Settings", <Settings />)] },
  ];
  return (
    <div className="grid justify-items-start gap-3">
      <p className="text-sm text-muted-foreground">Use Ctrl+K or ⌘K to open the command dialog; Escape closes it.</p>
      <Button variant="outlined" onClick={() => setOpen(true)}>Open command palette</Button>
      <p role="status" aria-live="polite">Last selected command: {chosen}. Navigation is simulated locally.</p>
      <CommandDialog open={open} onOpenChange={setOpen} accessibleTitle="Search commands" placeholder="Type a command or search..." groups={groups} />
    </div>
  );
};
export default App;
