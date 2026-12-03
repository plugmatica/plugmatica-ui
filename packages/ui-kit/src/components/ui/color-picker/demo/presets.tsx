import {
  ColorPicker,
  type ColorPreset,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";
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
    <Stack width={320} gap="md">
      <ColorPicker
        value={value}
        onValueChange={setValue}
        presets={brandPresets}
      />
      <Typography.Text as="p" size="sm" color="muted">
        Brand colour: {value}
      </Typography.Text>
    </Stack>
  );
};

export default App;
