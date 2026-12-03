import { Stack, Typography, Button, Kbd } from "@plugmatica/ui-kit";
import * as React from "react";

/** Kbd is a visual hint; the host button owns the action. */
export default function App() {
  const [message, setMessage] = React.useState(
    "Choose an action to try the menu hints.",
  );
  return (
    <Stack gap="md" width={384}>
      <Typography.Text as="p" size="sm" color="muted">
        Display individual keys beside real actions. The keycaps do not register
        shortcuts themselves.
      </Typography.Text>
      <Stack gap="sm">
        <Button
          type="button"
          variant="outlined"
          fullWidth
          justify="between"
          trailing={<Kbd aria-label="K key">K</Kbd>}
          onClick={() =>
            setMessage("The search panel would open here (demo only).")
          }
        >
          Open search
        </Button>
        <Button
          type="button"
          variant="outlined"
          fullWidth
          justify="between"
          trailing={<Kbd aria-label="Question mark key">?</Kbd>}
          onClick={() =>
            setMessage("The help panel would open here (demo only).")
          }
        >
          Show help
        </Button>
      </Stack>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {message}
      </Typography.Text>
    </Stack>
  );
}
