import { PasswordInput, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [password, setPassword] = React.useState("");
  return (
    <Stack width={384} gap="sm">
      <Typography.Text
        as="label"
        htmlFor="demo-password"
        size="sm"
        weight="medium"
      >
        New password
      </Typography.Text>
      <PasswordInput
        id="demo-password"
        autoComplete="new-password"
        placeholder="Enter a password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {password.length} characters entered locally. Use the eye button to
        reveal or hide.
      </Typography.Text>
    </Stack>
  );
};

export default App;
