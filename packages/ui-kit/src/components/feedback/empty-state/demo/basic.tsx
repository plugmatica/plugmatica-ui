import {
  EmptyState,
  Icons,
  Stack,
  Typography,
  List,
  Checkbox,
} from "@plugmatica/ui-kit";
import * as React from "react";

const sampleItems = [
  { id: "design", name: "Design review", archived: false },
  { id: "notes", name: "Meeting notes", archived: false },
];

const App = () => {
  const [archivedOnly, setArchivedOnly] = React.useState(true);
  const visibleItems = sampleItems.filter(
    (item) => !archivedOnly || item.archived,
  );

  return (
    <Stack gap="md">
      <Checkbox
        label="Archived items only"
        checked={archivedOnly}
        onCheckedChange={(checked) => setArchivedOnly(checked === true)}
      />
      <Typography.Text as="p" role="status" size="sm">
        {visibleItems.length} {visibleItems.length === 1 ? "item" : "items"}{" "}
        match the current filter.
      </Typography.Text>
      {visibleItems.length === 0 ? (
        <EmptyState
          icon={<Icons.Search aria-hidden="true" />}
          title="No archived items"
          description="Clear the archived-only filter to show the available sample items."
          actions={[
            { key: "clear-filter", label: "Clear filter", variant: "outlined" },
          ]}
          onAction={(action) => {
            if (action.key === "clear-filter") setArchivedOnly(false);
          }}
        />
      ) : (
        <List
          density="compact"
          items={visibleItems.map((item) => ({
            id: item.id,
            title: item.name,
          }))}
        />
      )}
    </Stack>
  );
};

export default App;
