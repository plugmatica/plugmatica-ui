import * as React from "react";
import {
  Button,
  RadioGroup,
  Radio,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

/** Visible help, external help and a narrow RTL layout. */
export default function App() {
  const [choice, setChoice] = React.useState("important");
  const [rtl, setRtl] = React.useState(false);
  const hintId = React.useId();

  return (
    <Stack width={320} gap="md">
      <Stack direction="row">
        <Button
          type="button"
          variant="outlined"
          onClick={() => setRtl((v) => !v)}
        >
          {rtl ? "Switch to LTR" : "Preview RTL descriptions"}
        </Button>
      </Stack>
      <Stack gap="sm" dir={rtl ? "rtl" : "ltr"}>
        <RadioGroup
          aria-label="Notification level"
          value={choice}
          onValueChange={setChoice}
        >
          <Radio
            value="all"
            label="Everything"
            description="Receive every notification."
          />
          <Radio
            value="important"
            label="Only important"
            description="Receive high-priority and security updates, including unusually long notification subjects and account identifiers."
            aria-describedby={hintId}
          />
          <Radio
            value="none"
            label="None"
            description="Do not send notifications."
          />
        </RadioGroup>
        <Typography.Text id={hintId} as="p" size="sm" color="muted">
          Important notices can still arrive during quiet hours.
        </Typography.Text>
      </Stack>
      <Typography.Text
        role="status"
        aria-live="polite"
        as="p"
        size="sm"
        color="muted"
      >
        Selected level: {choice} (local preview only). Direction:{" "}
        {rtl ? "RTL" : "LTR"}.
      </Typography.Text>
    </Stack>
  );
}
