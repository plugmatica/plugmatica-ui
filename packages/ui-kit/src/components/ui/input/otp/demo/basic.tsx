import { OtpInput, Stack, Typography, Button } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [entered, setEntered] = React.useState("");
  const [generation, reset] = React.useState(0);

  return (
    <Stack width={384} gap="md">
      <Typography.Text size="sm" weight="medium">
        Six-digit verification code
      </Typography.Text>
      <OtpInput
        key={generation}
        length={6}
        name="verificationCode"
        aria-label="Six-digit verification code"
        onValueChange={setEntered}
      />
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {entered.length === 6
          ? "Six digits entered — ready for local validation."
          : `${entered.length} of 6 digits entered.`}
      </Typography.Text>
      <Stack direction="row">
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={() => {
            setEntered("");
            reset((previous) => previous + 1);
          }}
        >
          Reset code
        </Button>
      </Stack>
      <Typography.Text as="p" size="xs" color="muted">
        You can type one digit per box or paste a full code. No code is sent
        anywhere.
      </Typography.Text>
    </Stack>
  );
};

export default App;
