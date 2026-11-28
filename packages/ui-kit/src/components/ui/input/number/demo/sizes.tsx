import { NumberInput } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="flex flex-col gap-3 w-80">
    <NumberInput size="sm" aria-label="Small amount" placeholder="Small" />
    <NumberInput size="md" aria-label="Medium amount" placeholder="Medium" />
    <NumberInput size="lg" aria-label="Large amount" placeholder="Large" />
  </div>
);

export default App;
