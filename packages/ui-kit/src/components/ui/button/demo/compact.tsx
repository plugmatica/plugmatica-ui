import { Button, Stack, Typography, Icon, Card } from "@plugmatica/ui-kit";
import { useState } from "react";

export default function ButtonCompactDemo() {
  const [message, setMessage] = useState("Choose a compact toolbar action");
  return (
    <Stack align="start" gap="sm">
      <Card variant="outline" density="compact">
        <Stack direction="row" align="center" wrap gap="sm">
          <Button
            variant="text"
            size="sm"
            density="compact"
            shape="circle"
            iconSize="lg"
            leading={<Icon name="Command" />}
            aria-label="Open command menu (demo)"
            onClick={() => setMessage("Command menu requested (local demo)")}
          />
          <Button
            variant="text"
            size="sm"
            density="compact"
            shape="circle"
            iconSize="lg"
            leading={<Icon name="Bell" />}
            aria-label="Check notifications"
            onClick={() => setMessage("No new notifications (local demo)")}
          />
          <Button
            variant="outlined"
            size="sm"
            density="compact"
            iconSize="md"
            leading={<Icon name="Settings" />}
            onClick={() => setMessage("Plugin settings requested (local demo)")}
          >
            Plugin settings
          </Button>
        </Stack>
      </Card>
      <Typography.Text as="p" size="sm" role="status" aria-live="polite">
        {message}
      </Typography.Text>
    </Stack>
  );
}
