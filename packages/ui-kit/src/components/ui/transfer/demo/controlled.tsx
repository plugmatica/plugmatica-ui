import { Button, Transfer, Stack, Typography } from "@plugmatica/ui-kit";
import * as React from "react";

const channels = [
  { key: "email", title: "Email" },
  { key: "sms", title: "SMS" },
  { key: "push", title: "Push notifications" },
];

export default function TransferControlledDemo() {
  const [enabled, setEnabled] = React.useState<string[]>(["email"]);
  return (
    <Stack shrink gap="md">
      <Stack direction="row" wrap align="center" gap="sm">
        <Button size="sm" variant="outlined" onClick={() => setEnabled([])}>
          Clear all
        </Button>
        <Button
          size="sm"
          variant="outlined"
          onClick={() => setEnabled(channels.map((channel) => channel.key))}
        >
          Select all
        </Button>
      </Stack>
      <Transfer
        dataSource={channels}
        value={enabled}
        onValueChange={setEnabled}
        titles={["Available channels", "Subscribed channels"]}
      />
      <Typography.Text
        as="div"
        size="sm"
        color="muted"
        aria-live="polite"
        role="status"
      >
        Controlled value: {JSON.stringify(enabled)}
      </Typography.Text>
    </Stack>
  );
}
