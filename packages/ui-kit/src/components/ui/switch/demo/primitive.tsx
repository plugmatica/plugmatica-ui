import * as React from "react";
import { Stack, Switch, Typography } from "@plugmatica/ui-kit";

const App = () => {
  const [enabled, setEnabled] = React.useState(false);

  return (
    <Stack direction="row" align="center" gap="md" wrap>
      <Switch
        aria-label="Enable compact alert indicators"
        checked={enabled}
        onCheckedChange={setEnabled}
      />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Compact alert indicators: {enabled ? "on" : "off"}
      </Typography.Text>
    </Stack>
  );
};

export default App;
