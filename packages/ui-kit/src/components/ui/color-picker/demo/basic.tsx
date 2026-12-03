import { ColorPicker, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

// Uncontrolled: the picker owns its value. We observe updates for local preview.
const App: React.FC = () => {
  const [color, setColor] = React.useState("#4a86e8");
  return (
    <Stack width={384} gap="md">
      <ColorPicker defaultValue="#4a86e8" onValueChange={setColor} />
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        Preview: {color}
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted">
        Select a swatch or type a six-digit hex value. Changes are local to this
        example.
      </Typography.Text>
    </Stack>
  );
};

export default App;
