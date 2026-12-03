import { Button, Stack, Typography, Icon } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonIconsDemo() {
  const [selected, setSelected] = useState("Choose an icon placement");
  const [rtl, setRtl] = useState(false);
  return (
    <Stack align="start" gap="md">
      <Button
        variant="outlined"
        size="sm"
        onClick={() => setRtl((value) => !value)}
      >
        {rtl ? "Use left-to-right layout" : "Preview right-to-left layout"}
      </Button>
      <Stack
        dir={rtl ? "rtl" : "ltr"}
        fullWidth
        direction="row"
        align="center"
        wrap
        gap="md"
      >
        <Button
          leading={<Icon name="Download" />}
          onClick={() => setSelected("Leading download icon selected")}
        >
          Download
        </Button>
        <Button
          trailing={<Icon name="ArrowRight" />}
          onClick={() => setSelected("Trailing arrow icon selected")}
        >
          Continue
        </Button>
        <Button
          variant="outlined"
          leading={<Icon name="Download" />}
          trailing={<Icon name="Settings" />}
          onClick={() => setSelected("Both icon slots selected")}
        >
          Full Options
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {selected} · {rtl ? "Right-to-left" : "Left-to-right"} preview (no file
        is downloaded).
      </Typography.Text>
    </Stack>
  );
}
