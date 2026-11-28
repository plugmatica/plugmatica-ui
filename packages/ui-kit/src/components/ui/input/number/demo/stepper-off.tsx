import { NumberInput } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <div className="flex items-center gap-3">
    <div className="w-80">
      <NumberInput stepper={false} aria-label="Amount without stepper buttons" placeholder="No steppers" />
    </div>
  </div>
);

export default App;
