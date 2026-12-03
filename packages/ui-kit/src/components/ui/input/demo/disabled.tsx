import { Button, Input, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  const [locked, setLocked] = React.useState(true);
  return (
    <Stack width={384} gap="md">
      <Stack gap="xs">
        <Typography.Text as="label" htmlFor="input-disabled-name" size="sm">
          Account name {locked ? "(disabled)" : "(editable)"}
        </Typography.Text>
        <Input
          id="input-disabled-name"
          defaultValue="Plugmatica demo"
          disabled={locked}
        />
      </Stack>
      <Stack direction="row">
        <Button
          type="button"
          size="sm"
          variant="outlined"
          onClick={() => setLocked((value) => !value)}
        >
          {locked ? "Enable editing" : "Disable editing"}
        </Button>
      </Stack>
      <Stack gap="xs">
        <Typography.Text as="label" htmlFor="input-readonly-id" size="sm">
          Reference ID (read-only)
        </Typography.Text>
        <Input id="input-readonly-id" defaultValue="PM-DEMO-1042" readOnly />
      </Stack>
      <Typography.Text as="p" size="xs" color="muted">
        Disabled fields cannot be edited or focused; read-only fields can still
        be focused and copied.
      </Typography.Text>
    </Stack>
  );
}
