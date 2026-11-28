import { ColorPicker, type ColorPreset } from "@plugmatica/ui-kit";
import * as React from "react";

const brandPresets: ColorPreset[] = [
  { value: "#2563eb", label: "Brand blue" },
  { value: "#7c3aed", label: "Brand violet" },
  { value: "#059669", label: "Success green" },
  { value: "#d97706", label: "Warning amber" },
  { value: "#dc2626", label: "Danger red" },
  { value: "#111827", label: "Neutral ink" },
];

const App = () => {
  const [value, setValue] = React.useState(brandPresets[0].value);
  return (
    <div className="max-w-xs space-y-3">
      <ColorPicker
        value={value}
        onValueChange={setValue}
        presets={brandPresets}
      />
      <p className="text-sm text-muted-foreground">Brand colour: {value}</p>
    </div>
  );
};

export default App;
