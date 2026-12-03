import * as React from "react";
import {
  Button,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** Controlled choice, an unavailable option, and a disabled group. */
export default function App() {
  const [choice, setChoice] = React.useState("daily");
  const [disabled, setDisabled] = React.useState(false);

  return (
    <Stack gap="md">
      <RadioGroup
        aria-label="Report delivery frequency"
        value={choice}
        onValueChange={setChoice}
        disabled={disabled}
      >
        <Radio value="daily" label="Daily digest" />
        <Radio value="weekly" label="Weekly digest" />
        <Radio
          value="monthly"
          label="Monthly digest"
          description="This option is unavailable in this demo."
          disabled
        />
      </RadioGroup>
      <Stack direction="row">
        <Button
          type="button"
          variant="outlined"
          onClick={() => setDisabled((value) => !value)}
        >
          {disabled ? "Enable group" : "Disable group"}
        </Button>
      </Stack>
      <Typography.Text
        role="status"
        aria-live="polite"
        as="p"
        size="sm"
        color="muted"
      >
        Current choice: {choice}. Group {disabled ? "disabled" : "enabled"}.
      </Typography.Text>
    </Stack>
  );
}
