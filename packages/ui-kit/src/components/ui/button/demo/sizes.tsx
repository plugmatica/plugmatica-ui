import { Button, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonSizesDemo() {
  const [selected, setSelected] = useState("Choose a size preset");
  return (
    <Stack align="start" gap="md">
      <Stack direction="row" align="center" wrap gap="md">
        <Button size="sm" onClick={() => setSelected("Small (sm)")}>
          Small
        </Button>
        <Button size="md" onClick={() => setSelected("Medium (md)")}>
          Medium
        </Button>
        <Button size="lg" onClick={() => setSelected("Large (lg)")}>
          Large
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {selected} (local demo)
      </Typography.Text>
    </Stack>
  );
}
