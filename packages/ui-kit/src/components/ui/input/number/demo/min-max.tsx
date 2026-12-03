import { NumberInput, Stack } from "@plugmatica/ui-kit";
import type React from "react";

const App: React.FC = () => (
  <Stack width={320}>
    <NumberInput
      aria-label="Quantity from zero to ten"
      placeholder="0–10 (step 2)"
      min={0}
      max={10}
      step={2}
      defaultValue={4}
    />
  </Stack>
);

export default App;
