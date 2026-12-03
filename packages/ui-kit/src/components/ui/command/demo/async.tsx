import { Command, Card, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [loading, setLoading] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [chosen, setChosen] = React.useState("None");
  const [results, setResults] = React.useState<{ id: string; name: string }[]>(
    [],
  );

  React.useEffect(() => {
    setResults([]); // Never display stale results for a newly typed query.
    if (!search.trim()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    // Deterministic local simulation, not a network search.
    const timer = window.setTimeout(() => {
      setResults(
        [1, 2, 3].map((i) => ({
          id: `${i}`,
          name: `Local result ${i} for "${search}"`,
        })),
      );
      setLoading(false);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [search]);

  return (
    <Stack width={448} gap="md">
      <Card variant="outline" contentInset="none">
        <Command
          shouldFilter={false}
          placeholder="Search a simulated directory..."
          value={search}
          onValueChange={setSearch}
          loading={loading}
          emptyContent={
            loading
              ? "Searching locally…"
              : search
                ? "No local results."
                : "Type to search the local sample directory."
          }
          items={results.map((result) => ({
            id: result.id,
            label: result.name,
            icon: <Icon name="User" />,
            onSelect: () => setChosen(result.name),
          }))}
        />
      </Card>
      <Typography.Text as="p" role="status" aria-live="polite">
        {loading ? "Looking up local sample entries…" : `Selected: ${chosen}.`}
      </Typography.Text>
    </Stack>
  );
};
export default App;
