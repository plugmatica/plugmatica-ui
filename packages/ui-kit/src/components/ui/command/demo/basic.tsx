import { Calculator, Calendar, CreditCard, Settings, Smile, Trash2, User } from "lucide-react";
import * as React from "react";
import { Command, type CommandGroupProp } from "@plugmatica/ui-kit";

const App = () => {
  const [chosen, setChosen] = React.useState("None");
  const item = (label: string, icon: React.ReactNode, shortcut: string, destructive = false) => ({
    label,
    icon,
    shortcut,
    variant: destructive ? "destructive" as const : "default" as const,
    onSelect: () => setChosen(label),
  });
  const groups: CommandGroupProp[] = [
    { heading: "Suggestions", items: [
      item("Calendar", <Calendar />, "⌘C"), item("Search Emoji", <Smile />, "⌘E"), item("Calculator", <Calculator />, "⌘K"),
    ]},
    { heading: "Settings", items: [
      item("Profile", <User />, "⌘P"), item("Billing", <CreditCard />, "⌘B"),
      item("Settings", <Settings />, "⌘S"), item("Delete Account", <Trash2 />, "⌘⇧D", true),
    ]},
  ];
  return (
    <div className="grid max-w-md gap-3">
      <Command className="border shadow-md" placeholder="Search local actions..." groups={groups} />
      <p role="status" aria-live="polite">Last selected action: {chosen}. This demo does not execute account changes.</p>
    </div>
  );
};
export default App;
