import { Command } from "@plugmatica/ui-kit";
import { User } from "lucide-react";
import * as React from "react";

const App = () => {
  const [loading, setLoading] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [chosen, setChosen] = React.useState("None");
  const [results, setResults] = React.useState<{ id: string; name: string }[]>([]);

  React.useEffect(() => {
    setResults([]); // Never display stale results for a newly typed query.
    if (!search.trim()) { setLoading(false); return; }
    setLoading(true);
    // Deterministic local simulation, not a network search.
    const timer = window.setTimeout(() => {
      setResults([1, 2, 3].map((i) => ({ id: `${i}`, name: `Local result ${i} for "${search}"` })));
      setLoading(false);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [search]);

  return (
    <div className="grid max-w-md gap-3">
      <Command
        className="border shadow-md"
        shouldFilter={false}
        placeholder="Search a simulated directory..."
        value={search}
        onValueChange={setSearch}
        loading={loading}
        emptyContent={loading ? "Searching locally…" : search ? "No local results." : "Type to search the local sample directory."}
        items={results.map((result) => ({
          id: result.id,
          label: result.name,
          icon: <User aria-hidden="true" />,
          onSelect: () => setChosen(result.name),
        }))}
      />
      <p role="status" aria-live="polite">{loading ? "Looking up local sample entries…" : `Selected: ${chosen}.`}</p>
    </div>
  );
};
export default App;
