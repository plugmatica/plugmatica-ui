import { Checkbox, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [selected, setSelected] = React.useState(false);

  return (
    <Stack gap="sm">
      <Stack direction="row" align="center" gap="md">
        <Checkbox
          aria-label="Select the sample item"
          checked={selected}
          onCheckedChange={(checked) => setSelected(checked === true)}
        />
        <Typography.Text size="sm" color="muted">
          Standalone control (no field label)
        </Typography.Text>
      </Stack>
      <Typography.Text as="p" role="status" aria-live="polite">
        Sample item: {selected ? "selected" : "not selected"}.
      </Typography.Text>
    </Stack>
  );
};

export default App;
