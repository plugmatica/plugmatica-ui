import { Button, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function StructuredButtonDemo() {
  const [selected, setSelected] = useState(false);
  return (
    <Stack gap="sm">
      <Button
        extension="button.demo.structured"
        variant="outlined"
        fullWidth
        multiline
        justify="between"
        trailing={<Icon name="ChevronRight" />}
        onClick={() => setSelected((value) => !value)}
      >
        <Stack align="stretch" gap="xs">
          <Typography.Text weight="medium" color="inherit">
            Inspect item
          </Typography.Text>
          <Typography.Text color="muted">
            A descriptive row with room for a longer label.
          </Typography.Text>
        </Stack>
      </Button>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {selected ? "Sample item selected." : "Sample item not selected."}
      </Typography.Text>
    </Stack>
  );
}
