import { Button, Stack, Typography } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonActionOnClickDemo() {
  const [count, setCount] = useState(0);
  // The identical function is intentionally supplied to both props.
  // Button runs it once through the owner-action lifecycle, not twice.
  const increment = () => setCount((value) => value + 1);

  return (
    <Stack align="start" gap="sm">
      <Button type="button" action={increment} onClick={increment}>
        Run shared handler
      </Button>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        Shared handler invoked {count} {count === 1 ? "time" : "times"}.
      </Typography.Text>
    </Stack>
  );
}
