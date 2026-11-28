import { NumberInput } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="flex items-center gap-3">
    <div className="w-80">
      <NumberInput aria-label="Quantity" placeholder="Enter a number…" />
    </div>
  </div>
);

export default App;
