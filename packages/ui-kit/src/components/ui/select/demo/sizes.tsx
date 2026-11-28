import * as React from "react";
import { Select } from "@plugmatica/ui-kit";

const sizes = ["sm", "md", "lg"] as const;
const options = [
  { value: "standard", label: "Standard priority" },
  { value: "urgent", label: "Urgent priority" },
  { value: "deferred", label: "Deferred priority" },
];

export default function App() {
  const [selections, setSelections] = React.useState<Record<string, string>>({
    sm: "standard", md: "standard", lg: "standard",
  });
  const baseId = React.useId();

  return (
    <div className="grid max-w-sm gap-4">
      {sizes.map((size) => (
        <div key={size} className="grid gap-2">
          <span id={`${baseId}-${size}`} className="text-sm font-medium">{size.toUpperCase()} trigger</span>
          <Select
            size={size}
            value={selections[size]}
            onValueChange={(next) => setSelections((current) => ({ ...current, [size]: next }))}
            options={options}
            aria-labelledby={`${baseId}-${size}`}
          />
          <p role="status" className="text-xs text-muted-foreground">{size.toUpperCase()}: {selections[size]}</p>
        </div>
      ))}
    </div>
  );
}
