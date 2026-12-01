import { Button, Icon, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function StructuredButtonDemo() {
  const [selected, setSelected] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Button
        extension="button.demo.structured"
        fullWidth
        multiline
        justify="between"
        trailing={<Icon name="ChevronRight" />}
        onClick={() => setSelected((value) => !value)}
      >
        <Stack align="stretch" gap="xs">
          <Typography.Text weight="medium">Inspect item</Typography.Text>
          <Typography.Text color="muted">A descriptive row with room for a longer label.</Typography.Text>
        </Stack>
      </Button>
      <p role="status" aria-live="polite">{selected ? "Sample item selected." : "Sample item not selected."}</p>
    </div>
  );
}
