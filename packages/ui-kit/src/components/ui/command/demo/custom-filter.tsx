import { Command, Card, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [selected, setSelected] = React.useState("None");
  // Match only from the start, unlike cmdk's default fuzzy search.
  const customFilter = (value: string, search: string) =>
    value.toLowerCase().startsWith(search.toLowerCase()) ? 1 : 0;
  const groups = [
    {
      heading: "Fruits",
      items: ["Apple", "Banana", "Blueberry", "Cherry"].map((label) => ({
        label,
        value: label.toLowerCase(),
        onSelect: () => setSelected(label),
      })),
    },
  ];
  return (
    <Stack width={448} gap="md">
      <Typography.Text as="p" size="sm" color="muted">
        Try typing{" "}
        <Typography.Text as="strong" weight="semibold" size="sm">
          bl
        </Typography.Text>{" "}
        to match Blueberry. Typing{" "}
        <Typography.Text as="strong" weight="semibold" size="sm">
          ue
        </Typography.Text>{" "}
        produces no match because this filter only matches prefixes.
      </Typography.Text>
      <Card variant="outline" contentInset="none">
        <Command
          filter={customFilter}
          placeholder="Search by prefix..."
          groups={groups}
        />
      </Card>
      <Typography.Text as="p" role="status" aria-live="polite">
        Fruit selected locally: {selected}.
      </Typography.Text>
    </Stack>
  );
};
export default App;
