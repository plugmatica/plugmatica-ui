import { OtpInput, Stack, Typography, Button } from "@plugmatica/ui-kit";
import * as React from "react";

const App: React.FC = () => {
  const [code, setCode] = React.useState("");

  return (
    <Stack width={384} gap="md">
      <Typography.Text size="sm" weight="medium">
        Parent-controlled confirmation code
      </Typography.Text>
      <OtpInput
        length={6}
        value={code}
        onValueChange={setCode}
        aria-label="Confirmation code"
      />
      <Stack direction="row" wrap gap="md">
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={() => setCode("123456")}
        >
          Fill sample
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={() => setCode("")}
        >
          Clear externally
        </Button>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Controlled value contains {code.length} of 6 digits.
      </Typography.Text>
    </Stack>
  );
};

export default App;
