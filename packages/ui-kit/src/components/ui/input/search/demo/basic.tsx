import { SearchInput } from "@plugmatica/ui-kit";
import * as React from "react";

const ITEMS = ["Invoices", "Integrations", "API keys", "Billing", "Audit log"];
const App: React.FC = () => {
  const [query, setQuery] = React.useState("");
  const filtered = ITEMS.filter((item) => item.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="grid w-full max-w-sm gap-3">
      <label htmlFor="search-local" className="text-sm font-medium">Filter settings</label>
      <SearchInput id="search-local" placeholder="Search settings…" defaultValue="" onChange={(e) => setQuery(e.currentTarget.value)} />
      <p role="status" className="text-sm opacity-70">{filtered.length} matching settings (local filter).</p>
      <ul className="list-disc ps-5 text-sm">
        {filtered.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
};

export default App;
