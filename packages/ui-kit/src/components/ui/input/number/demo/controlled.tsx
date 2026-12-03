import { NumberInput, Stack, Typography } from "@plugmatica/ui-kit";
import React from "react";

const App: React.FC = () => {
  const [value, setValue] = React.useState<number | null>(3);

  return (
    <Stack direction="row" align="center" gap="md" wrap>
      <Stack width={320}>
        <NumberInput
          aria-label="Controlled quantity"
          value={value}
          onValueChange={setValue}
          min={0}
          max={10}
          step={1}
        />
      </Stack>

      <Typography.Text size="sm" color="muted" role="status">
        Value: {value === null ? "null" : value}
      </Typography.Text>
    </Stack>
  );
};

export default App;
