import { Input, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

export default function App() {
  const [email, setEmail] = React.useState("");
  return (
    <Stack width={384} gap="sm">
      <Typography.Text
        htmlFor="input-basic-email"
        as="label"
        size="sm"
        weight="medium"
      >
        Email address
      </Typography.Text>
      <Input
        id="input-basic-email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="name@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        aria-describedby="input-basic-preview"
      />
      <Typography.Text
        id="input-basic-preview"
        as="p"
        size="xs"
        color="muted"
        role="status"
      >
        {email
          ? `Current value: ${email}`
          : "Type to preview the controlled value."}
      </Typography.Text>
    </Stack>
  );
}
