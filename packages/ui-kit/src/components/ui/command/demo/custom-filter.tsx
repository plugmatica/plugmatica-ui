import { Command } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [selected, setSelected] = React.useState("None");
  // Match only from the start, unlike cmdk's default fuzzy search.
  const customFilter = (value: string, search: string) =>
    value.toLowerCase().startsWith(search.toLowerCase()) ? 1 : 0;
  const groups = [{
    heading: "Fruits",
    items: ["Apple", "Banana", "Blueberry", "Cherry"].map((label) => ({
      label,
      value: label.toLowerCase(),
      onSelect: () => setSelected(label),
    })),
  }];
  return (
    <div className="grid max-w-md gap-3">
      <p className="text-sm text-muted-foreground">Try typing <strong>bl</strong> to match Blueberry. Typing <strong>ue</strong> produces no match because this filter only matches prefixes.</p>
      <Command className="border shadow-md" filter={customFilter} placeholder="Search by prefix..." groups={groups} />
      <p role="status" aria-live="polite">Fruit selected locally: {selected}.</p>
    </div>
  );
};
export default App;
