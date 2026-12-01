import { Badge, List, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  {
    id: "runtime",
    title: "Runtime API",
    description: "Core runtime services",
    metadata: <Badge variant="success">Healthy</Badge>,
  },
  {
    id: "shell",
    title: "Runtime Shell",
    description: "Application host and navigation",
    metadata: <Badge variant="info">Active</Badge>,
  },
];

const App: React.FC = () => (
  <Stack align="stretch" gap="lg">
    <List items={items} density="compact" variant="outline" />
    <List items={items} density="default" />
    <List items={items} density="relaxed" variant="subtle" />
  </Stack>
);

export default App;
