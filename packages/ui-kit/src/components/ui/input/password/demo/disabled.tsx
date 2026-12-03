import { PasswordInput, Stack, Typography } from "@plugmatica/ui-kit";
import type * as React from "react";

const App: React.FC = () => (
  <Stack width={384} gap="lg">
    <Stack gap="sm">
      <Typography.Text
        as="label"
        htmlFor="password-disabled"
        size="sm"
        weight="medium"
      >
        Locked account
      </Typography.Text>
      <PasswordInput
        id="password-disabled"
        disabled
        defaultValue="not-a-real-secret"
      />
      <Typography.Text as="p" size="xs" color="muted">
        Disabled: neither typing nor revealing is available.
      </Typography.Text>
    </Stack>
    <Stack gap="sm">
      <Typography.Text
        as="label"
        htmlFor="password-readonly"
        size="sm"
        weight="medium"
      >
        Read-only preview
      </Typography.Text>
      <PasswordInput
        id="password-readonly"
        readOnly
        defaultValue="sample-only"
      />
      <Typography.Text as="p" size="xs" color="muted">
        Read-only: cannot edit, but the visibility control remains usable.
      </Typography.Text>
    </Stack>
  </Stack>
);

export default App;
