import { NumberInput, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack width={384} gap="md">
    <NumberInput
      aria-label="Price"
      placeholder="Price (precision=2, step=0.1)"
      step={0.1}
      precision={2}
      defaultValue={0.2}
    />
    <NumberInput
      aria-label="Weight"
      placeholder="Weight (precision=1, step=0.1)"
      step={0.1}
      precision={1}
      defaultValue={0.3}
    />
    <NumberInput
      aria-label="Unrounded decimal"
      placeholder="No precision (may show float artifacts)"
      step={0.1}
      defaultValue={0.2}
    />
  </Stack>
);

export default App;
