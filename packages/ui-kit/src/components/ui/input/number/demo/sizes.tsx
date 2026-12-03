import { NumberInput, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack width={320} gap="md">
    <NumberInput size="sm" aria-label="Small amount" placeholder="Small" />
    <NumberInput size="md" aria-label="Medium amount" placeholder="Medium" />
    <NumberInput size="lg" aria-label="Large amount" placeholder="Large" />
  </Stack>
);

export default App;
