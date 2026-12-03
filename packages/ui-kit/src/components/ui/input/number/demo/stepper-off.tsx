import { NumberInput, Stack } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack width={320}>
    <NumberInput
      stepper={false}
      aria-label="Amount without stepper buttons"
      placeholder="No steppers"
    />
  </Stack>
);

export default App;
