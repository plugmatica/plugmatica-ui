import { Button, ColorPicker, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ColorPickerControlledDemo() {
  const [value, setValue] = React.useState("#2563eb");
  return (
    <Stack width={384} gap="md">
      <ColorPicker value={value} onValueChange={setValue} />
      <Stack direction="row" wrap align="start" gap="sm">
        <Button variant="outlined" onClick={() => setValue("#2563eb")}>
          Set blue externally
        </Button>
        <Button variant="outlined" onClick={() => setValue("#16a34a")}>
          Set green externally
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" aria-live="polite">
        Controlled value: {value}
      </Typography.Text>
    </Stack>
  );
}
