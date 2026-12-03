import { Select, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const allCustomers = [
  "Apex Manufacturing",
  "Atlas Components",
  "Bluewave Electronics",
  "Cedar Health Supplies",
  "Evergreen Distribution",
  "Greenfield Produce",
  "Harbour Foods",
  "Lighthouse Pharma",
  "Northstar Retail",
  "Oak & Stone Furnishings",
  "Orion Industrial",
  "Riverside Beverages",
  "Coastal Logistics",
  "Cobalt Paper",
  "Copper Supplies",
  "Coral Services",
  "Courier Network",
];
const pageSize = 4;

/** A deterministic local simulation of a paged remote service; no network or persistence. */
export default function App() {
  const [value, setValue] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [matches, setMatches] = React.useState<string[]>([]);
  const [page, setPage] = React.useState(1);
  const labelId = React.useId();
  const moreTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (moreTimer.current !== null) window.clearTimeout(moreTimer.current);
    setLoadingMore(false);
    setPage(1);
    const normalized = search.trim();
    if (normalized.length < 2) {
      setLoading(false);
      setMatches([]);
      return;
    }

    setLoading(true);
    // Simulate a cancellable request so older search results cannot overwrite a new query.
    const timer = window.setTimeout(() => {
      setMatches(
        allCustomers.filter((name) =>
          name.toLocaleLowerCase().includes(normalized.toLocaleLowerCase()),
        ),
      );
      setLoading(false);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  React.useEffect(
    () => () => {
      if (moreTimer.current !== null) window.clearTimeout(moreTimer.current);
    },
    [],
  );

  const pageMatches =
    !loading && search.trim().length >= 2
      ? matches.slice(0, page * pageSize)
      : [];
  // Retain the selected entry even when the current remote page excludes it.
  const visibleNames =
    value && !pageMatches.includes(value)
      ? [value, ...pageMatches]
      : pageMatches;
  const options = visibleNames.map((name) => ({ value: name, label: name }));
  const hasMore = !loading && page * pageSize < matches.length;

  function loadMore() {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    moreTimer.current = window.setTimeout(() => {
      setPage((current) => current + 1);
      setLoadingMore(false);
      moreTimer.current = null;
    }, 200);
  }

  return (
    <Stack width={384} gap="md">
      <Typography.Text id={labelId} size="sm" weight="medium">
        Customer (simulated remote search)
      </Typography.Text>
      <Select
        searchable
        minSearchLength={2}
        value={value}
        onValueChange={setValue}
        options={options}
        searchValue={search}
        onSearchValueChange={setSearch}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        loadingMore={loadingMore}
        loadMoreLabel="Show next page"
        aria-labelledby={labelId}
        placeholder="Choose a customer"
        searchPlaceholder="Enter at least 2 characters"
        emptyContent="No matching customers"
      />
      <Typography.Text
        role="status"
        aria-live="polite"
        as="p"
        size="sm"
        color="muted"
      >
        {loading
          ? "Loading sample data…"
          : `Showing ${pageMatches.length} of ${matches.length} matching customers.`}
        {value ? ` Selected: ${value}.` : ""}
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted">
        This demo simulates delayed, paged responses in the browser. No server
        request is made.
      </Typography.Text>
    </Stack>
  );
}
