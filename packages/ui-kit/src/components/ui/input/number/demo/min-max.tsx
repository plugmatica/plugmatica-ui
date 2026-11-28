import { NumberInput } from "@plugmatica/ui-kit";
import type React from "react";

const App: React.FC = () => (
  <div className="flex items-center gap-3">
    <div className="w-80">
      <NumberInput
        aria-label="Quantity from zero to ten"
        placeholder="0–10 (step 2)"
        min={0}
        max={10}
        step={2}
        defaultValue={4}
      />
    </div>
  </div>
);

export default App;
