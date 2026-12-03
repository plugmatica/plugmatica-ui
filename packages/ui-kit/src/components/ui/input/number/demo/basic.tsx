import { NumberInput, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack width={320}>
    <NumberInput aria-label="Quantity" placeholder="Enter a number…" />
  </Stack>
);

export default App;
