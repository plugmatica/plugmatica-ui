import { ColorPicker, type ColorPreset } from "@plugmatica/ui-kit";
import * as React from "react";

const namedPresets: ColorPreset[] = [
  { value: "#2563eb", label: "Ocean blue" },
  { value: "#16a34a", label: "Forest green" },
  { value: "#dc2626", label: "Signal red" },
];

export default function ColorPickerNamedSwatchesDemo() {
  const [color, setColor] = React.useState(namedPresets[0].value);
  const name = namedPresets.find((preset) => preset.value === color)?.label ?? "Custom color";
  return (
    <div className="grid max-w-sm gap-3">
      <ColorPicker presets={namedPresets} value={color} onValueChange={setColor} />
      <p role="status" aria-live="polite">Selection: {name} ({color}).</p>
      <p className="text-xs text-muted-foreground">Open the picker and navigate swatches with arrow keys, Home or End. Their accessible names are color descriptions, not hex-only labels.</p>
    </div>
  );
}
