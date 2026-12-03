import { Stack, Typography, Card, Kbd } from "@plugmatica/ui-kit";
import * as React from "react";

/** The focused example container, not Kbd, listens for the keyboard. */
export default function App() {
  const [last, setLast] = React.useState("No shortcut used yet.");
  const handleShortcut = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase();
    if (
      (event.ctrlKey || event.metaKey) &&
      key === "k" &&
      !event.altKey &&
      !event.shiftKey
    ) {
      event.preventDefault();
      setLast("Control/Command + K detected in this demo.");
    } else if (
      event.altKey &&
      key === "j" &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey
    ) {
      event.preventDefault();
      setLast("Alt + J detected in this demo.");
    } else if (
      event.shiftKey &&
      key === "j" &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      event.preventDefault();
      setLast("Shift + J detected in this demo.");
    }
  };

  return (
    <Stack gap="md" width={512}>
      <Typography.Text as="p" size="sm" color="muted">
        Tab into the practice area, then use a displayed combination. Some
        browser/OS shortcuts may be reserved.
      </Typography.Text>
      <Card
        variant="outline"
        role="group"
        tabIndex={0}
        aria-label="Keyboard shortcut practice"
        onKeyDown={handleShortcut}
      >
        <Stack gap="md">
          <Stack direction="row" wrap align="center" gap="md">
            <Typography.Text size="sm">Default separator:</Typography.Text>
            <Kbd aria-label="Control or Command plus K">Ctrl+K</Kbd>
            <Kbd>Alt+J</Kbd>
          </Stack>
          <Stack direction="row" wrap align="center" gap="md">
            <Typography.Text size="sm">Custom separator:</Typography.Text>
            <Kbd separator="-" aria-label="Shift plus J">
              Shift-J
            </Kbd>
          </Stack>
          <Stack direction="row" wrap align="center" gap="md">
            <Typography.Text size="sm">
              Empty separator (one key):
            </Typography.Text>
            <Kbd separator="" aria-label="One shortcut key">
              FnKey
            </Kbd>
          </Stack>
          <Stack direction="row" wrap align="center" gap="md">
            <Typography.Text size="sm">Explicit keys:</Typography.Text>
            <Kbd keys={["Ctrl", "+"]} aria-label="Control and plus key" />
          </Stack>
        </Stack>
      </Card>
      <Typography.Text as="p" size="sm" color="muted" role="status">
        {last}
      </Typography.Text>
    </Stack>
  );
}
