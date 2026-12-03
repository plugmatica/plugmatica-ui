import {
  ColorPicker,
  type ColorPreset,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
import * as React from "react";

const namedPresets: ColorPreset[] = [
  { value: "#2563eb", label: "Ocean blue" },
  { value: "#16a34a", label: "Forest green" },
  { value: "#dc2626", label: "Signal red" },
];

export default function ColorPickerNamedSwatchesDemo() {
  const [color, setColor] = React.useState(namedPresets[0].value);
  const name =
    namedPresets.find((preset) => preset.value === color)?.label ??
    "Custom color";
  return (
    <Stack width={384} gap="md">
      <ColorPicker
        presets={namedPresets}
        value={color}
        onValueChange={setColor}
      />
      <Typography.Text as="p" role="status" aria-live="polite">
        Selection: {name} ({color}).
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted">
        Open the picker and navigate swatches with arrow keys, Home or End.
        Their accessible names are color descriptions, not hex-only labels.
      </Typography.Text>
    </Stack>
  );
}
