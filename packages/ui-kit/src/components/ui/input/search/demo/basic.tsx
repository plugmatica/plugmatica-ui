import { SearchInput, Stack, Typography, List } from "@plugmatica/ui-kit";
import * as React from "react";

const ITEMS = ["Invoices", "Integrations", "API keys", "Billing", "Audit log"];
const App: React.FC = () => {
  const [query, setQuery] = React.useState("");
  const filtered = ITEMS.filter((item) =>
    item.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Stack width={384} gap="md">
      <Typography.Text
        as="label"
        htmlFor="search-local"
        size="sm"
        weight="medium"
      >
        Filter settings
      </Typography.Text>
      <SearchInput
        id="search-local"
        placeholder="Search settings…"
        defaultValue=""
        onChange={(e) => setQuery(e.currentTarget.value)}
      />
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {filtered.length} matching settings (local filter).
      </Typography.Text>
      <List
        aria-label="Matching settings"
        density="compact"
        items={filtered.map((item) => ({ id: item, title: item }))}
        emptyContent="No matching settings"
      />
    </Stack>
  );
};

export default App;
