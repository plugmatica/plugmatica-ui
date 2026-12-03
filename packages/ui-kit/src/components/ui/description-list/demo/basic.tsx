import { Stack, Card, DescriptionList } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  { label: "Component Name", value: "DescriptionList" },
  { label: "Category", value: "Data Display" },
  { label: "Version", value: "0.0.1" },
  { label: "Status", value: "Stable" },
];

const App: React.FC = () => (
  <Stack width={448}>
    <Card variant="outline">
      <DescriptionList items={items} fixedLabelWidth />
    </Card>
  </Stack>
);

export default App;
