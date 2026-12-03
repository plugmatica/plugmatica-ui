import { OtpInput, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [invite, setInvite] = React.useState("");
  return (
    <Stack width={448} gap="md">
      <Typography.Text size="sm" weight="medium">
        Eight-character invitation code
      </Typography.Text>
      <OtpInput
        length={8}
        alphanumeric
        aria-label="Invitation code"
        value={invite}
        onValueChange={setInvite}
      />
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {invite.length}/8 characters entered; letters and digits only.
      </Typography.Text>
      <Typography.Text as="p" size="xs" color="muted">
        Try pasting “a7- B9 c2!”: punctuation and spaces are removed.
      </Typography.Text>
    </Stack>
  );
};

export default App;
