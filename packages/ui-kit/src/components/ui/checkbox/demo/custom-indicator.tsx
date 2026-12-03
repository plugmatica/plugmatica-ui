import { Checkbox, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [useDefault, setUseDefault] = React.useState(true);
  const [useDot, setUseDot] = React.useState(true);

  return (
    <Stack gap="md">
      <Checkbox
        label="Default check icon"
        checked={useDefault}
        onCheckedChange={(checked) => setUseDefault(checked === true)}
      />
      <Checkbox
        label="Custom dot indicator"
        description="Uses the public Icon component instead of the default check."
        indicator={
          <Icon name="Circle" size={8} fill="currentColor" strokeWidth={0} />
        }
        checked={useDot}
        onCheckedChange={(checked) => setUseDot(checked === true)}
      />
      <Typography.Text as="p" role="status" aria-live="polite">
        Default: {useDefault ? "checked" : "unchecked"}; custom:{" "}
        {useDot ? "checked" : "unchecked"}.
      </Typography.Text>
    </Stack>
  );
};

export default App;
