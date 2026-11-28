import { EmptyState, Icons } from "@plugmatica/ui-kit";
import * as React from "react";

const sampleItems = [
  { id: "design", name: "Design review", archived: false },
  { id: "notes", name: "Meeting notes", archived: false },
];

const App = () => {
  const [archivedOnly, setArchivedOnly] = React.useState(true);
  const visibleItems = sampleItems.filter((item) => !archivedOnly || item.archived);

  return (
    <div className="grid gap-3">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={archivedOnly}
          onChange={(event) => setArchivedOnly(event.currentTarget.checked)}
        />
        Archived items only
      </label>
      <p role="status" className="text-sm">
        {visibleItems.length} {visibleItems.length === 1 ? "item" : "items"} match the current filter.
      </p>
      {visibleItems.length === 0 ? (
        <EmptyState
          icon={<Icons.Search aria-hidden="true" />}
          title="No archived items"
          description="Clear the archived-only filter to show the available sample items."
          actions={[{ key: "clear-filter", label: "Clear filter", variant: "outlined" }]}
          onAction={(action) => {
            if (action.key === "clear-filter") setArchivedOnly(false);
          }}
        />
      ) : (
        <ul className="list-disc pl-6">
          {visibleItems.map((item) => <li key={item.id}>{item.name}</li>)}
        </ul>
      )}
    </div>
  );
};

export default App;
