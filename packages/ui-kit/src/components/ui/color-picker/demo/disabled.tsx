import { Button, ColorPicker, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App = () => {
  const [locked, setLocked] = React.useState(true);
  const [value, setValue] = React.useState("#4a86e8");
  return (
    <Stack width={384} gap="md">
      <ColorPicker value={value} onValueChange={setValue} disabled={locked} />
      <Button
        variant="outlined"
        onClick={() => setLocked((previous) => !previous)}
      >
        {locked ? "Enable color editing" : "Disable color editing"}
      </Button>
      <Typography.Text as="p" role="status" aria-live="polite">
        {locked ? "Locked" : "Editable"}: {value}
      </Typography.Text>
    </Stack>
  );
};
export default App;
