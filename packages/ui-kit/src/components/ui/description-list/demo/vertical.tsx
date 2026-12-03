import { Stack, Card, DescriptionList } from "@plugmatica/ui-kit";
import type * as React from "react";

const items = [
  {
    label: "Bio",
    value:
      "Software engineer at Plugmatica, focusing on UI/UX and modular systems.",
  },
  {
    label: "Interests",
    value: "Rust, React, WASM, and open-source development.",
  },
];

const App: React.FC = () => (
  <Stack width={512}>
    <Card variant="outline">
      <DescriptionList items={items} orientation="vertical" />
    </Card>
  </Stack>
);

export default App;
