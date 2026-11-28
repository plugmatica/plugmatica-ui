import { Input } from "@plugmatica/ui-kit";
import { RotateCcw, Search, X } from "lucide-react";
import * as React from "react";

export default function App() {
  const [query, setQuery] = React.useState("plugins");
  const [subdomain, setSubdomain] = React.useState("workspace");
  const [rtl, setRtl] = React.useState(false);
  return (
    <div className="grid max-w-sm gap-3" dir={rtl ? "rtl" : "ltr"}>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={rtl} onChange={(event) => setRtl(event.target.checked)} />
        Preview right-to-left placement
      </label>
      <div className="grid gap-1">
        <label htmlFor="input-search-adorned" className="text-sm">Search phrase</label>
        <Input id="input-search-adorned" prefix={<Search aria-hidden="true" />}
          endAction={
            <button type="button" aria-label="Clear search phrase" disabled={!query} onClick={() => setQuery("")}>
              <X aria-hidden="true" />
            </button>
          }
          value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search plugins" />
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {query ? `Query: ${query}` : "Search phrase cleared."}
      </p>
      <div className="grid gap-1">
        <label htmlFor="input-workspace-adorned" className="text-sm">Workspace subdomain</label>
        <Input id="input-workspace-adorned"
          startAction={
            <button type="button" aria-label="Use example subdomain" onClick={() => setSubdomain("demo")}>
              <RotateCcw aria-hidden="true" />
            </button>
          }
          suffix=".app" value={subdomain} onChange={(event) => setSubdomain(event.target.value)}
          maxLength={18} autoComplete="off" aria-describedby="input-workspace-preview" />
      </div>
      <p id="input-workspace-preview" className="text-xs text-muted-foreground" role="status">
        Preview (local only): {subdomain || "[subdomain]"}.app
      </p>
    </div>
  );
}
