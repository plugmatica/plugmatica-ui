import { NumberInput } from "@plugmatica/ui-kit";
import React from "react";

const App: React.FC = () => {
  const [value, setValue] = React.useState<number | null>(3);

  return (
    <div className="flex items-center gap-3">
      <div className="w-80">
        <NumberInput
          aria-label="Controlled quantity"
          value={value}
          onValueChange={setValue}
          min={0}
          max={10}
          step={1}
        />
      </div>

      <div className="text-sm opacity-70">
        Value: {value === null ? "null" : value}
      </div>
    </div>
  );
};

export default App;
