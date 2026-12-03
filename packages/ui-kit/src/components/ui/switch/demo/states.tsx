import * as React from "react";
import { Stack, Switch, Typography } from "@plugmatica/ui-kit";

const App = () => {
  const [active, setActive] = React.useState(false);

  return (
    <Stack gap="md">
      <Switch
        label="Editable setting"
        checked={active}
        onCheckedChange={setActive}
      />
      <Switch label="Disabled while on" disabled defaultChecked />
      <Switch label="Disabled while off" disabled />
      <Typography.Text as="p" size="sm" color="muted" role="status">
        Editable setting: {active ? "on" : "off"}. The disabled examples cannot
        be changed.
      </Typography.Text>
    </Stack>
  );
};

export default App;
