import { Mentions, type MentionOption } from "@plugmatica/ui-kit";
import * as React from "react";

const directory = ["Alice", "Alicia", "Bob", "Charlie"].map<MentionOption>(
  (label) => ({ label, value: label.toLowerCase() }),
);

/** Local delayed fixture only: no network request is made. */
export default function MentionsAsyncSearchDemo() {
  const [options, setOptions] = React.useState<MentionOption[]>(directory);
  const [pending, setPending] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [value, setValue] = React.useState("");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  const handleSearch = React.useCallback((nextQuery: string) => {
    if (timer.current !== null) clearTimeout(timer.current);
    setQuery(nextQuery);
    setPending(true);
    timer.current = setTimeout(() => {
      setOptions(directory.filter((option) =>
        option.label.toLowerCase().includes(nextQuery.toLowerCase()),
      ));
      setPending(false);
      timer.current = null;
    }, 350);
  }, []);

  return (
    <div className="grid max-w-md gap-3">
      <p className="text-sm text-muted-foreground">Mock directory lookup with a 350ms delay and stale-request cancellation.</p>
      <Mentions
        aria-label="Mention a directory member"
        value={value}
        onValueChange={setValue}
        options={options}
        onSearch={handleSearch}
        searchPending={pending}
        loadingState="Searching directory…"
        emptyState="No matching people"
        placeholder="Type @ to mention someone"
        rows={4}
      />
      <p role="status" className="text-sm text-muted-foreground">{pending ? "Searching…" : `Results for ${query || "all names"}: ${options.length}`} · {value || "No mention selected"}</p>
    </div>
  );
}
